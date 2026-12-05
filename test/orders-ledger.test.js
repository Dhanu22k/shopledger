'use strict';

var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');

function orderDb() {
  return {
    orders: [
      { id: 1, date: '15/03/2022' },
      { id: 2, date: '30/01/2022' },
      { id: 3, date: '28/12/2021' }
    ]
  };
}

function settlementDb() {
  return {
    nextSettlementId: 1,
    settlements: [],
    customers: [{
      id: 7,
      name: 'Meera',
      openingBalance: 0,
      totalBilled: 2432.01,
      totalSettled: 1200,
      balance: 1232.01
    }]
  };
}

test('CURRENT BEHAVIOUR: orders.list sorts mixed DD/MM/YYYY dates lexically', function () {
  var result = orders.list(orderDb());
  assert.deepEqual(result.map(function (order) { return order.id; }), [2, 3, 1]);
});

test('CURRENT BEHAVIOUR: orders.list applies YYYY-MM-DD picker range to normalized strings lexically', function () {
  var result = orders.list(orderDb(), { from: '2022-01-01', to: '2022-03-31' });
  assert.deepEqual(result.map(function (order) { return order.id; }), [2, 3, 1]);
});

test('CURRENT BEHAVIOUR: dates.normalizeDateKey converts YYYY-MM-DD but leaves DD/MM/YYYY unchanged', function () {
  assert.equal(dates.normalizeDateKey('2022-03-15'), '15/03/2022');
  assert.equal(dates.normalizeDateKey('15/03/2022'), '15/03/2022');
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement handles numeric amount as expected', function () {
  var result = ledger.recordSettlement(settlementDb(), 7, 500, 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.customer.balance, 732.01);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement concatenates a JSON string amount into totalSettled', function () {
  var db = settlementDb();
  var result = ledger.recordSettlement(db, 7, '500', 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, '1200500');
  assert.equal(result.customer.balance, -1198067.99);
  assert.equal(result.settlement.amount, 500);
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement rejects zero and negative amounts', function () {
  [0, -500].forEach(function (amount) {
    var result = ledger.recordSettlement(settlementDb(), 7, amount, 'cash');
    assert.equal(result.ok, false);
    assert.equal(result.error, 'Settlement amount must be greater than zero');
  });
});

test('CURRENT BEHAVIOUR: ledger.recordSettlement accepts non-numeric string and corrupts totals', function () {
  var result = ledger.recordSettlement(settlementDb(), 7, 'not-a-number', 'cash');
  assert.equal(result.ok, true);
  assert.equal(result.customer.totalSettled, '1200not-a-number');
  assert.equal(Number.isNaN(result.customer.balance), true);
  assert.equal(Number.isNaN(result.settlement.amount), true);
});

