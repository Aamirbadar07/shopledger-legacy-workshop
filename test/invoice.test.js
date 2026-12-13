var assert = require('assert');
var store = require('../lib/store');
var invoice = require('../lib/invoice');
var reports = require('../lib/reports');

var db = store.read();
var order1001 = db.orders.find(function (o) { return o.id === 1001; });
assert(order1001, 'Order #1001 must exist in db.json');

var fig1001 = invoice.computeInvoiceFigures(order1001);
assert.strictEqual(fig1001.subtotal, 610);
assert.strictEqual(fig1001.discount, 0);
assert.strictEqual(fig1001.tax, 66.9);
assert.strictEqual(fig1001.total, 676.9);
assert.strictEqual(fig1001.rows[0].gstPercent, 18);
assert.strictEqual(fig1001.rows[1].gstPercent, 5);

var html1001 = invoice.render(order1001);
assert(html1001.indexOf('₹676.90') !== -1, 'Rendered invoice #1001 should show ₹676.90');
assert(html1001.indexOf('Accountant Reconciliation Notice') === -1, 'Invoice #1001 should have no mismatch notice');

var recon = reports.getGstReconciliation(db);
assert.strictEqual(recon.mismatchCount, 0, 'Expected 0 GST reconciliation mismatches');
assert.strictEqual(recon.totalDelta, 0, 'Expected 0 total GST delta');

console.log('PASS: invoice figures and GST reconciliation match across all ' + recon.totalChecked + ' active orders.');
