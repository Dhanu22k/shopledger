var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function item(name, price, qty, hsn, gstRate) {
  return { name: name, price: price, qty: qty, hsn: hsn, gstRate: gstRate };
}

var cases = [
  {
    name: 'FIXED BEHAVIOUR: #1001 mixed 5% and 12% items without a coupon',
    order: { id: 1001, items: [item('Rice', 100, 2, '1006', 5), item('Ghee', 250, 1, '0405', 12)] },
    expected: { subtotal: 450, discount: 0, tax: 40, cgst: 20, sgst: 20, total: 490 }
  },
  {
    name: 'FIXED BEHAVIOUR: #1002 SAVE10 discount is applied before tax',
    order: { id: 1002, coupon: 'SAVE10', items: [item('Rice', 600, 1, '1006', 5), item('Ghee', 400, 1, '0405', 12)] },
    expected: { subtotal: 1000, discount: 100, tax: 70.2, cgst: 35.1, sgst: 35.1, total: 970.2 }
  },
  {
    name: 'FIXED BEHAVIOUR: #1004 SAVE10 discount cap is applied before tax',
    order: { id: 1004, coupon: 'SAVE10', items: [item('Rice', 1000, 1, '1006', 5), item('Ghee', 1240, 1, '0405', 12)] },
    expected: { subtotal: 2240, discount: 150, tax: 185.49, cgst: 92.75, sgst: 92.74, total: 2275.49 }
  },
  {
    name: 'FIXED BEHAVIOUR: #1008 all 18% items without a coupon',
    order: { id: 1008, items: [item('Tea', 500, 2, '0902', 18)] },
    expected: { subtotal: 1000, discount: 0, tax: 180, cgst: 90, sgst: 90, total: 1180 }
  }
];

cases.forEach(function (entry) {
  test(entry.name, function () {
    var figures = invoice.computeInvoiceFigures(entry.order);
    var checkout = pricing.computeTotals(entry.order.items, entry.order.coupon);
    assert.deepEqual({
      subtotal: figures.subtotal,
      discount: figures.discount,
      tax: figures.tax,
      cgst: figures.cgst,
      sgst: figures.sgst,
      total: figures.total
    }, entry.expected);
    assert.equal(checkout.total, entry.expected.total);
  });
});

test('invoice figures match checkout totals and per-line GST', function () {
  cases.forEach(function (entry) {
    var figures = invoice.computeInvoiceFigures(entry.order);
    var checkout = pricing.computeTotals(entry.order.items, entry.order.coupon);
    assert.deepEqual({
      subtotal: figures.subtotal,
      discount: figures.discount,
      tax: figures.tax,
      cgst: figures.cgst,
      sgst: figures.sgst,
      total: figures.total
    }, {
      subtotal: checkout.subtotal,
      discount: checkout.discount,
      tax: checkout.tax,
      cgst: checkout.cgst,
      sgst: checkout.sgst,
      total: checkout.total
    }, 'order #' + entry.order.id + ' invoice totals');
    assert.deepEqual(figures.rows.map(function (row) {
      return { gstPercent: row.gstPercent, lineTax: row.lineTax };
    }), checkout.lines.map(function (line) {
      return { gstPercent: line.gstPercent, lineTax: line.tax };
    }), 'order #' + entry.order.id + ' line GST');
  });
});


