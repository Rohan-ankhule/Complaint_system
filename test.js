(function (root) {
  'use strict';

  const assertImpl = typeof require !== 'undefined'
    ? require('assert')
    : Object.assign(
        function (cond, msg) {
          if (!cond) throw new Error(msg || 'Assertion failed');
        },
        {
          strictEqual(actual, expected, msg) {
            if (actual !== expected) {
              throw new Error(`${msg || 'strictEqual failed'}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
            }
          }
        }
      );

  const createStore = typeof require !== 'undefined'
    ? require('./app.js').createStore
    : root.SCMS_createStore;

  function makeMemoryStorage() {
    const map = new Map();
    return {
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => map.set(k, String(v))
    };
  }

  function runTests() {
    const assert = assertImpl;
    const store = createStore(makeMemoryStorage());

    // 1. Seed data check
    const initial = store.load();
    const cmp1 = initial.complaints.find((c) => c.id === 'CMP001');
    assert(cmp1, 'CMP001 seed must exist');
    assert.strictEqual(cmp1.title, 'Classroom fan not working');
    assert.strictEqual(cmp1.department, 'Maintenance');
    assert.strictEqual(cmp1.priority, 'Medium');
    assert.strictEqual(cmp1.status, 'In Progress');

    // 2. Authentication enforcement
    assert.strictEqual(store.login('aarav.s', 'wrong').ok, false, 'Wrong password must fail');
    assert.strictEqual(store.submitComplaint({ title: 'X', category: 'Library', priority: 'Low', description: 'Y' }).ok, false, 'Unauthenticated submit must fail');

    // 3. Student registration & login
    const regDup = store.registerStudent({ name: 'Dup', roll: '1', username: 'aarav.s', password: 'password' });
    assert.strictEqual(regDup.ok, false, 'Duplicate username must fail');

    const regOk = store.registerStudent({ name: 'Rohan Patil', roll: 'TE-A-15', username: 'rohan.p', password: 'secret' });
    assert.strictEqual(regOk.ok, true, 'New student registration must succeed');

    // 4. Submit complaint -> sequential ID, auto-routing, Submitted status, photo & anonymous
    const sub = store.submitComplaint({
      title: 'Broken chair in Reading Hall',
      category: 'Library',
      priority: 'Low',
      description: 'Chair 12 leg is loose.',
      photo: 'data:image/png;base64,iVBORw0KGgo=',
      anonymous: true
    });
    assert.strictEqual(sub.ok, true);
    assert.strictEqual(sub.complaint.id, 'CMP006');
    assert.strictEqual(sub.complaint.department, 'Library');
    assert.strictEqual(sub.complaint.status, 'Submitted');
    assert.strictEqual(sub.complaint.anonymous, true);

    // Track by ID
    const tracked = store.trackComplaintById('cmp001');
    assert(tracked && tracked.id === 'CMP001');
    assert.strictEqual(tracked.studentLabel, 'Protected');

    // 5. Anonymous masking: Department vs Admin
    assert.strictEqual(store.login('dept.lib', 'dept123').ok, true);
    const deptVisible = store.getVisibleComplaints('department');
    const deptCmp6 = deptVisible.find((c) => c.id === 'CMP006');
    assert(deptCmp6, 'Library dept should see CMP006');
    assert.strictEqual(deptCmp6.studentName, 'Anonymous Student');
    assert.strictEqual(store.formatStudentIdentity(deptCmp6, 'department'), 'Anonymous Student');

    // Department cannot touch another department's complaint
    assert.strictEqual(store.advanceComplaintStatus('CMP002', 'In Progress', 'Try').ok, false);

    // 6. Linear transitions & mandatory resolution remark
    assert.strictEqual(store.advanceComplaintStatus('CMP006', 'Resolved', 'Skip').ok, false, 'Cannot skip Submitted -> Resolved');
    assert.strictEqual(store.advanceComplaintStatus('CMP006', 'Pending', 'Received').ok, true);
    assert.strictEqual(store.advanceComplaintStatus('CMP006', 'In Progress', 'Repairing').ok, true);
    assert.strictEqual(store.advanceComplaintStatus('CMP006', 'Resolved', '   ').ok, false, 'Resolve requires remark');
    assert.strictEqual(store.advanceComplaintStatus('CMP006', 'Resolved', 'Replaced chair leg.').ok, true);

    // 7. Admin visibility on anonymous + reassign + category management
    assert.strictEqual(store.login('admin', 'admin123').ok, true);
    const adminCmp6 = store.getVisibleComplaints('admin').find((c) => c.id === 'CMP006');
    assert.strictEqual(store.formatStudentIdentity(adminCmp6, 'admin'), 'Rohan Patil (TE-A-15) [Anonymous]');
    assert.strictEqual(store.reassignDepartment('CMP002', 'Academic & Administration').ok, true);
    assert.strictEqual(store.addCategory('Hostel & Mess', 'Maintenance').ok, true);
    assert.strictEqual(store.getDepartmentForCategory('Hostel & Mess'), 'Maintenance');

    // 8. Student feedback & reopen flow
    assert.strictEqual(store.login('rohan.p', 'secret').ok, true);
    assert.strictEqual(store.submitFeedback('CMP006', 5, 'Clean fix!').ok, true);
    assert.strictEqual(store.reopenComplaint('CMP006', '').ok, false, 'Reopen requires reason');
    const reopened = store.reopenComplaint('CMP006', 'Chair started wobbling again');
    assert.strictEqual(reopened.ok, true);
    assert.strictEqual(reopened.complaint.status, 'Pending');
    assert.strictEqual(reopened.complaint.feedback, null);

    return 'ALL VERIFICATION CHECKS PASSED (8/8 test groups)';
  }

  if (typeof require !== 'undefined' && require.main === module) {
    console.log(runTests());
  } else {
    root.runSCMSTests = runTests;
  }
})(typeof window !== 'undefined' ? window : globalThis);
