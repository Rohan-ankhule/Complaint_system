(function (root) {
  'use strict';

  const STORAGE_KEY = 'icem_scms_v1';
  const STATUS_FLOW = ['Submitted', 'Pending', 'In Progress', 'Resolved'];
  const DEPARTMENTS = ['Maintenance', 'Library', 'Laboratory', 'Academic & Administration'];

  const DEFAULT_CATEGORIES = [
    { name: 'Classroom Fans / Projectors', department: 'Maintenance' },
    { name: 'Water & Washrooms', department: 'Maintenance' },
    { name: 'Library', department: 'Library' },
    { name: 'Laboratory Equipment', department: 'Laboratory' },
    { name: 'Academic & Administration', department: 'Academic & Administration' }
  ];

  const DEFAULT_USERS = [
    { username: 'aarav.s', password: 'stud123', role: 'student', name: 'Aarav Sharma', roll: 'FE-A-12' },
    { username: 'sneha.k', password: 'stud123', role: 'student', name: 'Sneha Kulkarni', roll: 'SE-B-08' },
    { username: 'admin', password: 'admin123', role: 'admin', name: 'ICEM Admin' },
    { username: 'dept.maint', password: 'dept123', role: 'department', department: 'Maintenance', name: 'Maintenance Dept' },
    { username: 'dept.lib', password: 'dept123', role: 'department', department: 'Library', name: 'Library Dept' },
    { username: 'dept.lab', password: 'dept123', role: 'department', department: 'Laboratory', name: 'Laboratory Dept' },
    { username: 'dept.acad', password: 'dept123', role: 'department', department: 'Academic & Administration', name: 'Academic & Admin Dept' }
  ];

  const DEFAULT_COMPLAINTS = [
    {
      id: 'CMP001',
      title: 'Classroom fan not working',
      category: 'Classroom Fans / Projectors',
      department: 'Maintenance',
      priority: 'Medium',
      status: 'In Progress',
      description: 'Ceiling fan near the second row in Room 204 is not spinning.',
      studentUsername: 'aarav.s',
      studentName: 'Aarav Sharma',
      studentRoll: 'FE-A-12',
      anonymous: false,
      photo: '',
      createdAt: '2026-12-01 09:30',
      remarks: [
        { status: 'Submitted', by: 'Aarav Sharma', note: 'Complaint submitted.', at: '2026-12-01 09:30' },
        { status: 'Pending', by: 'ICEM Admin', note: 'Forwarded to Maintenance.', at: '2026-12-01 10:15' },
        { status: 'In Progress', by: 'Maintenance Dept', note: 'Electrician assigned to inspect Room 204.', at: '2026-12-01 14:00' }
      ],
      feedback: null
    },
    {
      id: 'CMP002',
      title: 'Water cooler leaking near Block B',
      category: 'Water & Washrooms',
      department: 'Maintenance',
      priority: 'High',
      status: 'Pending',
      description: 'Drinking water cooler on Block B ground floor is leaking continuously.',
      studentUsername: 'sneha.k',
      studentName: 'Sneha Kulkarni',
      studentRoll: 'SE-B-08',
      anonymous: false,
      photo: '',
      createdAt: '2026-12-02 11:10',
      remarks: [
        { status: 'Submitted', by: 'Sneha Kulkarni', note: 'Complaint submitted.', at: '2026-12-02 11:10' },
        { status: 'Pending', by: 'Maintenance Dept', note: 'Queued for plumbing check.', at: '2026-12-02 12:00' }
      ],
      feedback: null
    },
    {
      id: 'CMP003',
      title: 'Reference textbooks missing in Engineering Section',
      category: 'Library',
      department: 'Library',
      priority: 'Low',
      status: 'Submitted',
      description: 'Two Engineering Mechanics reference copies listed as available are missing from rack 4.',
      studentUsername: 'aarav.s',
      studentName: 'Aarav Sharma',
      studentRoll: 'FE-A-12',
      anonymous: true,
      photo: '',
      createdAt: '2026-12-02 15:20',
      remarks: [
        { status: 'Submitted', by: 'Anonymous Student', note: 'Complaint submitted.', at: '2026-12-02 15:20' }
      ],
      feedback: null
    },
    {
      id: 'CMP004',
      title: 'Oscilloscope probe faulty in Electronics Lab',
      category: 'Laboratory Equipment',
      department: 'Laboratory',
      priority: 'High',
      status: 'Resolved',
      description: 'Bench 3 CRO channel A probe shows distorted signal.',
      studentUsername: 'sneha.k',
      studentName: 'Sneha Kulkarni',
      studentRoll: 'SE-B-08',
      anonymous: false,
      photo: '',
      createdAt: '2026-11-29 10:00',
      remarks: [
        { status: 'Submitted', by: 'Sneha Kulkarni', note: 'Complaint submitted.', at: '2026-11-29 10:00' },
        { status: 'Pending', by: 'Laboratory Dept', note: 'Inspection scheduled.', at: '2026-11-29 11:00' },
        { status: 'In Progress', by: 'Laboratory Dept', note: 'Testing replacement probe.', at: '2026-11-29 14:20' },
        { status: 'Resolved', by: 'Laboratory Dept', note: 'Replaced faulty probe on bench 3 and verified output.', at: '2026-11-30 09:45' }
      ],
      feedback: { rating: 5, comment: 'Fixed quickly before practical exam.' }
    },
    {
      id: 'CMP005',
      title: 'Bonafide certificate request delay',
      category: 'Academic & Administration',
      department: 'Academic & Administration',
      priority: 'Medium',
      status: 'In Progress',
      description: 'Applied 4 days ago for scholarship bonafide certificate; still awaiting signature.',
      studentUsername: 'aarav.s',
      studentName: 'Aarav Sharma',
      studentRoll: 'FE-A-12',
      anonymous: false,
      photo: '',
      createdAt: '2026-12-03 09:15',
      remarks: [
        { status: 'Submitted', by: 'Aarav Sharma', note: 'Complaint submitted.', at: '2026-12-03 09:15' },
        { status: 'Pending', by: 'ICEM Admin', note: 'Forwarded to office desk.', at: '2026-12-03 10:00' },
        { status: 'In Progress', by: 'Academic & Admin Dept', note: 'Sent for Principal office signature.', at: '2026-12-03 11:45' }
      ],
      feedback: null
    }
  ];

  function createSeedState() {
    return {
      users: JSON.parse(JSON.stringify(DEFAULT_USERS)),
      categories: JSON.parse(JSON.stringify(DEFAULT_CATEGORIES)),
      complaints: JSON.parse(JSON.stringify(DEFAULT_COMPLAINTS)),
      nextSeq: 6,
      session: null
    };
  }

  function nowLabel() {
    const d = new Date();
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  function createStore(storage) {
    function load() {
      try {
        const raw = storage.getItem(STORAGE_KEY);
        if (!raw) {
          const seed = createSeedState();
          storage.setItem(STORAGE_KEY, JSON.stringify(seed));
          return seed;
        }
        return JSON.parse(raw);
      } catch {
        const seed = createSeedState();
        storage.setItem(STORAGE_KEY, JSON.stringify(seed));
        return seed;
      }
    }

    function save(state) {
      storage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    function getSession(state) {
      if (!state.session) return null;
      return state.users.find((u) => u.username === state.session.username) || null;
    }

    function login(username, password) {
      const state = load();
      const uname = (username || '').trim();
      const user = state.users.find((u) => u.username === uname && u.password === password);
      if (!user) return { ok: false, error: 'Invalid username or password.' };
      state.session = { username: user.username, role: user.role };
      save(state);
      return { ok: true, user };
    }

    function registerStudent({ name, roll, username, password }) {
      const state = load();
      const cleanUser = (username || '').trim();
      const cleanName = (name || '').trim();
      const cleanRoll = (roll || '').trim();
      if (!cleanName || !cleanRoll || !cleanUser || !password || password.length < 4) {
        return { ok: false, error: 'All fields are required (password min 4 chars).' };
      }
      if (state.users.some((u) => u.username.toLowerCase() === cleanUser.toLowerCase())) {
        return { ok: false, error: 'Username already exists.' };
      }
      const user = { username: cleanUser, password, role: 'student', name: cleanName, roll: cleanRoll };
      state.users.push(user);
      state.session = { username: user.username, role: 'student' };
      save(state);
      return { ok: true, user };
    }

    function logout() {
      const state = load();
      state.session = null;
      save(state);
    }

    function getDepartmentForCategory(categoryName, stateObj) {
      const state = stateObj || load();
      const cat = state.categories.find((c) => c.name === categoryName);
      return cat ? cat.department : 'Academic & Administration';
    }

    function submitComplaint({ title, category, priority, description, photo, anonymous }) {
      const state = load();
      const user = getSession(state);
      if (!user || user.role !== 'student') {
        return { ok: false, error: 'Student authentication required.' };
      }
      const cleanTitle = (title || '').trim();
      const cleanDesc = (description || '').trim();
      if (!cleanTitle || !cleanDesc || !category || !priority) {
        return { ok: false, error: 'Please fill in all required fields.' };
      }
      const id = 'CMP' + String(state.nextSeq).padStart(3, '0');
      state.nextSeq += 1;
      const department = getDepartmentForCategory(category, state);
      const stamp = nowLabel();
      const complaint = {
        id,
        title: cleanTitle,
        category,
        department,
        priority,
        status: 'Submitted',
        description: cleanDesc,
        studentUsername: user.username,
        studentName: user.name,
        studentRoll: user.roll,
        anonymous: Boolean(anonymous),
        photo: photo || '',
        createdAt: stamp,
        remarks: [
          {
            status: 'Submitted',
            by: anonymous ? 'Anonymous Student' : user.name,
            note: 'Complaint submitted.',
            at: stamp
          }
        ],
        feedback: null
      };
      state.complaints.unshift(complaint);
      save(state);
      return { ok: true, complaint };
    }

    function getNextStatus(currentStatus) {
      const idx = STATUS_FLOW.indexOf(currentStatus);
      return idx >= 0 && idx < STATUS_FLOW.length - 1 ? STATUS_FLOW[idx + 1] : null;
    }

    function advanceComplaintStatus(complaintId, targetStatus, remarkText) {
      const state = load();
      const user = getSession(state);
      if (!user || (user.role !== 'admin' && user.role !== 'department')) {
        return { ok: false, error: 'Admin or Department authentication required.' };
      }
      const cmp = state.complaints.find((c) => c.id === complaintId);
      if (!cmp) return { ok: false, error: 'Complaint not found.' };
      if (user.role === 'department' && cmp.department !== user.department) {
        return { ok: false, error: 'Not authorized for another department.' };
      }
      const expectedNext = getNextStatus(cmp.status);
      if (!expectedNext || targetStatus !== expectedNext) {
        return { ok: false, error: `Invalid transition. Next allowed status is ${expectedNext || 'none'}.` };
      }
      const cleanRemark = (remarkText || '').trim();
      if (targetStatus === 'Resolved' && !cleanRemark) {
        return { ok: false, error: 'Resolution remark is required when marking Resolved.' };
      }
      cmp.status = targetStatus;
      cmp.remarks.push({
        status: targetStatus,
        by: user.name,
        note: cleanRemark || `Status updated to ${targetStatus}.`,
        at: nowLabel()
      });
      save(state);
      return { ok: true, complaint: cmp };
    }

    function reassignDepartment(complaintId, newDept) {
      const state = load();
      const user = getSession(state);
      if (!user || user.role !== 'admin') {
        return { ok: false, error: 'Admin authentication required.' };
      }
      if (!DEPARTMENTS.includes(newDept)) {
        return { ok: false, error: 'Invalid department.' };
      }
      const cmp = state.complaints.find((c) => c.id === complaintId);
      if (!cmp) return { ok: false, error: 'Complaint not found.' };
      if (cmp.department === newDept) return { ok: true, complaint: cmp };
      const oldDept = cmp.department;
      cmp.department = newDept;
      cmp.remarks.push({
        status: cmp.status,
        by: user.name,
        note: `Reassigned from ${oldDept} to ${newDept}.`,
        at: nowLabel()
      });
      save(state);
      return { ok: true, complaint: cmp };
    }

    function submitFeedback(complaintId, rating, comment) {
      const state = load();
      const user = getSession(state);
      if (!user || user.role !== 'student') {
        return { ok: false, error: 'Student authentication required.' };
      }
      const cmp = state.complaints.find((c) => c.id === complaintId);
      if (!cmp || cmp.studentUsername !== user.username) {
        return { ok: false, error: 'Complaint not found for this student.' };
      }
      if (cmp.status !== 'Resolved') {
        return { ok: false, error: 'Feedback is available only after resolution.' };
      }
      const numRating = Number(rating);
      if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
        return { ok: false, error: 'Rating must be between 1 and 5.' };
      }
      cmp.feedback = { rating: numRating, comment: (comment || '').trim() };
      save(state);
      return { ok: true, complaint: cmp };
    }

    function reopenComplaint(complaintId, reason) {
      const state = load();
      const user = getSession(state);
      if (!user || user.role !== 'student') {
        return { ok: false, error: 'Student authentication required.' };
      }
      const cmp = state.complaints.find((c) => c.id === complaintId);
      if (!cmp || cmp.studentUsername !== user.username) {
        return { ok: false, error: 'Complaint not found for this student.' };
      }
      if (cmp.status !== 'Resolved') {
        return { ok: false, error: 'Only resolved complaints can be reopened.' };
      }
      const cleanReason = (reason || '').trim();
      if (!cleanReason) {
        return { ok: false, error: 'Please provide a reason for reopening.' };
      }
      cmp.status = 'Pending';
      cmp.feedback = null;
      cmp.remarks.push({
        status: 'Pending',
        by: cmp.anonymous ? 'Anonymous Student' : user.name,
        note: `Reopened by student: ${cleanReason}`,
        at: nowLabel()
      });
      save(state);
      return { ok: true, complaint: cmp };
    }

    function addCategory(name, department) {
      const state = load();
      const user = getSession(state);
      if (!user || user.role !== 'admin') {
        return { ok: false, error: 'Admin authentication required.' };
      }
      const clean = (name || '').trim();
      if (!clean || !DEPARTMENTS.includes(department)) {
        return { ok: false, error: 'Valid category name and department required.' };
      }
      if (state.categories.some((c) => c.name.toLowerCase() === clean.toLowerCase())) {
        return { ok: false, error: 'Category already exists.' };
      }
      state.categories.push({ name: clean, department });
      save(state);
      return { ok: true };
    }

    function removeCategory(name) {
      const state = load();
      const user = getSession(state);
      if (!user || user.role !== 'admin') {
        return { ok: false, error: 'Admin authentication required.' };
      }
      if (state.categories.length <= 1) {
        return { ok: false, error: 'At least one category must remain.' };
      }
      state.categories = state.categories.filter((c) => c.name !== name);
      save(state);
      return { ok: true };
    }

    function formatStudentIdentity(complaint, viewerRole) {
      if (!complaint.anonymous) {
        return `${complaint.studentName} (${complaint.studentRoll})`;
      }
      if (viewerRole === 'admin') {
        return `${complaint.studentName} (${complaint.studentRoll}) [Anonymous]`;
      }
      if (viewerRole === 'student') {
        return 'You (Submitted Anonymously)';
      }
      return 'Anonymous Student';
    }

    function getVisibleComplaints(viewerRole, options) {
      const state = load();
      const opts = options || {};
      const user = getSession(state);
      if (!user || user.role !== viewerRole) return [];
      let list = state.complaints.slice();
      if (viewerRole === 'student') {
        list = list.filter((c) => c.studentUsername === user.username);
      } else if (viewerRole === 'department') {
        list = list.filter((c) => c.department === user.department);
      }
      return list.map((c) => {
        const copy = Object.assign({}, c);
        if (viewerRole === 'department' && c.anonymous) {
          copy.studentName = 'Anonymous Student';
          copy.studentRoll = '';
          copy.studentUsername = 'anonymous';
        }
        return copy;
      }).filter((c) => {
        if (opts.status && c.status !== opts.status) return false;
        if (opts.priority && c.priority !== opts.priority) return false;
        if (opts.department && c.department !== opts.department) return false;
        if (opts.search) {
          const q = opts.search.trim().toLowerCase();
          if (q && !c.id.toLowerCase().includes(q) && !c.title.toLowerCase().includes(q)) {
            return false;
          }
        }
        return true;
      });
    }

    function trackComplaintById(idQuery) {
      const state = load();
      const user = getSession(state);
      if (!user) return null;
      const clean = (idQuery || '').trim().toUpperCase();
      const cmp = state.complaints.find((c) => c.id.toUpperCase() === clean);
      if (!cmp) return null;
      const isOwner = cmp.studentUsername === user.username;
      return {
        id: cmp.id,
        title: cmp.title,
        category: cmp.category,
        department: cmp.department,
        priority: cmp.priority,
        status: cmp.status,
        description: cmp.description,
        createdAt: cmp.createdAt,
        remarks: cmp.remarks,
        feedback: cmp.feedback,
        studentLabel: isOwner ? (cmp.anonymous ? 'You (Anonymous)' : `${cmp.studentName} (${cmp.studentRoll})`) : 'Protected'
      };
    }

    return {
      load,
      login,
      registerStudent,
      logout,
      getDepartmentForCategory,
      submitComplaint,
      getNextStatus,
      advanceComplaintStatus,
      reassignDepartment,
      submitFeedback,
      reopenComplaint,
      addCategory,
      removeCategory,
      formatStudentIdentity,
      getVisibleComplaints,
      trackComplaintById
    };
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function initUI() {
    const store = createStore(root.localStorage);
    let pendingPhotoDataUrl = '';
    let toastTimer = null;

    const $ = (id) => document.getElementById(id);

    function showToast(msg, isError) {
      const el = $('toast');
      el.textContent = msg;
      el.className = isError ? 'toast error' : 'toast';
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => el.classList.add('hidden'), 3500);
    }

    function statusClass(status) {
      return 'status-' + status.replace(/\s+/g, '-');
    }

    function renderStats(containerId, list) {
      const counts = {
        Total: list.length,
        Pending: list.filter((c) => c.status === 'Submitted' || c.status === 'Pending').length,
        'In Progress': list.filter((c) => c.status === 'In Progress').length,
        Resolved: list.filter((c) => c.status === 'Resolved').length
      };
      $(containerId).innerHTML = Object.entries(counts)
        .map(([k, v]) => `<div class="stat-card"><div class="stat-label">${escapeHtml(k)}</div><div class="stat-value">${v}</div></div>`)
        .join('');
    }

    function renderRemarksHtml(remarks) {
      return `
        <div class="remarks-box">
          <strong>Status History &amp; Remarks:</strong>
          <ul>
            ${remarks.map((r) => `<li><strong>${escapeHtml(r.status)}</strong> (${escapeHtml(r.at)}) &mdash; ${escapeHtml(r.by)}: ${escapeHtml(r.note)}</li>`).join('')}
          </ul>
        </div>
      `;
    }

    function renderComplaintCard(cmp, viewerRole) {
      const identity = store.formatStudentIdentity(cmp, viewerRole);
      const nextStatus = store.getNextStatus(cmp.status);
      let actionHtml = '';

      if (viewerRole === 'student' && cmp.status === 'Resolved') {
        if (cmp.feedback) {
          actionHtml = `
            <div class="action-bar">
              <span><strong>Your Feedback:</strong> ${cmp.feedback.rating}/5 &mdash; ${escapeHtml(cmp.feedback.comment || 'No comment')}</span>
              <button class="btn btn-secondary btn-sm" type="button" data-action="toggle-reopen" data-id="${cmp.id}">Reopen Issue</button>
            </div>
            <form class="inline-form hidden" data-form="reopen" data-id="${cmp.id}" style="margin-top:0.5rem;">
              <input type="text" name="reason" required placeholder="Reason for reopening..." />
              <button class="btn btn-danger btn-sm" type="submit">Confirm Reopen</button>
            </form>
          `;
        } else {
          actionHtml = `
            <div class="action-bar">
              <form class="inline-form" data-form="feedback" data-id="${cmp.id}">
                <select name="rating" required>
                  <option value="5">5 - Excellent</option>
                  <option value="4">4 - Good</option>
                  <option value="3">3 - Okay</option>
                  <option value="2">2 - Poor</option>
                  <option value="1">1 - Unresolved</option>
                </select>
                <input type="text" name="comment" placeholder="Optional feedback comment..." />
                <button class="btn btn-primary btn-sm" type="submit">Submit Feedback</button>
              </form>
              <button class="btn btn-secondary btn-sm" type="button" data-action="toggle-reopen" data-id="${cmp.id}">Reopen</button>
            </div>
            <form class="inline-form hidden" data-form="reopen" data-id="${cmp.id}" style="margin-top:0.5rem;">
              <input type="text" name="reason" required placeholder="Reason for reopening..." />
              <button class="btn btn-danger btn-sm" type="submit">Confirm Reopen</button>
            </form>
          `;
        }
      }

      if (viewerRole === 'admin' || viewerRole === 'department') {
        const reassignHtml = viewerRole === 'admin'
          ? `<select data-action="reassign" data-id="${cmp.id}">
              ${DEPARTMENTS.map((d) => `<option value="${escapeHtml(d)}" ${d === cmp.department ? 'selected' : ''}>${escapeHtml(d)}</option>`).join('')}
             </select>`
          : '';
        const transitionHtml = nextStatus
          ? `<form class="inline-form" data-form="advance" data-id="${cmp.id}" data-next="${nextStatus}">
              <input type="text" name="remark" ${nextStatus === 'Resolved' ? 'required' : ''} placeholder="${nextStatus === 'Resolved' ? 'Resolution remark (required)...' : 'Optional remark...'}" />
              <button class="btn btn-primary btn-sm" type="submit">Mark ${escapeHtml(nextStatus)}</button>
            </form>`
          : '<span class="muted">Resolved (awaiting student feedback)</span>';
        actionHtml = `<div class="action-bar">${reassignHtml}${transitionHtml}</div>`;
      }

      return `
        <article class="complaint-item">
          <div class="cmp-top">
            <div>
              <span class="cmp-id">${escapeHtml(cmp.id)}</span>
              <span class="cmp-title">${escapeHtml(cmp.title)}</span>
            </div>
            <div class="badges">
              <span class="badge priority-${escapeHtml(cmp.priority)}">${escapeHtml(cmp.priority)} Priority</span>
              <span class="badge ${statusClass(cmp.status)}">${escapeHtml(cmp.status)}</span>
            </div>
          </div>
          <div class="cmp-meta">
            <span><strong>Category:</strong> ${escapeHtml(cmp.category)}</span>
            <span><strong>Dept:</strong> ${escapeHtml(cmp.department)}</span>
            <span><strong>Submitted by:</strong> ${escapeHtml(identity)}</span>
            <span><strong>Date:</strong> ${escapeHtml(cmp.createdAt)}</span>
          </div>
          <p class="cmp-desc">${escapeHtml(cmp.description)}</p>
          ${cmp.photo ? `<img class="cmp-photo" src="${escapeHtml(cmp.photo)}" alt="Complaint attachment for ${escapeHtml(cmp.id)}" />` : ''}
          ${renderRemarksHtml(cmp.remarks)}
          ${actionHtml}
        </article>
      `;
    }

    function renderStudentView(state) {
      const catSelect = $('cmp-category');
      catSelect.innerHTML = state.categories
        .map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`)
        .join('');
      $('cmp-route-preview').textContent = store.getDepartmentForCategory(catSelect.value, state);

      const list = store.getVisibleComplaints('student', {
        status: $('student-filter-status').value
      });
      $('student-complaints-list').innerHTML = list.length
        ? list.map((c) => renderComplaintCard(c, 'student')).join('')
        : '<p class="muted">No complaints match this filter.</p>';
    }

    function renderAdminView(state) {
      renderStats('admin-stats', state.complaints);

      const deptSelect = $('admin-filter-dept');
      const prevDept = deptSelect.value;
      deptSelect.innerHTML = '<option value="">All Departments</option>' +
        DEPARTMENTS.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
      deptSelect.value = prevDept;

      const list = store.getVisibleComplaints('admin', {
        search: $('admin-search').value,
        department: deptSelect.value,
        priority: $('admin-filter-priority').value,
        status: $('admin-filter-status').value
      });
      $('admin-complaints-list').innerHTML = list.length
        ? list.map((c) => renderComplaintCard(c, 'admin')).join('')
        : '<p class="muted">No complaints match your filters.</p>';

      $('new-cat-dept').innerHTML = DEPARTMENTS.map((d) => `<option value="${escapeHtml(d)}">${escapeHtml(d)}</option>`).join('');
      $('category-list').innerHTML = state.categories.map((c) => `
        <li>
          <span><strong>${escapeHtml(c.name)}</strong> &rarr; ${escapeHtml(c.department)}</span>
          <button class="btn btn-secondary btn-sm" type="button" data-action="remove-cat" data-cat="${escapeHtml(c.name)}">Remove</button>
        </li>
      `).join('');

      const rows = DEPARTMENTS.map((dept) => {
        const items = state.complaints.filter((c) => c.department === dept);
        const resolved = items.filter((c) => c.status === 'Resolved').length;
        return `<tr><td>${escapeHtml(dept)}</td><td>${items.length}</td><td>${items.length - resolved}</td><td>${resolved}</td></tr>`;
      }).join('');
      $('admin-report-table').innerHTML = `
        <table class="report-table">
          <thead><tr><th>Department</th><th>Total</th><th>Open</th><th>Resolved</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      `;
    }

    function renderDeptView(user) {
      const allDept = store.getVisibleComplaints('department');
      renderStats('dept-stats', allDept);
      $('dept-heading').textContent = `${user.department} — Assigned Complaints`;

      const filtered = store.getVisibleComplaints('department', {
        search: $('dept-search').value,
        priority: $('dept-filter-priority').value,
        status: $('dept-filter-status').value
      });
      $('dept-complaints-list').innerHTML = filtered.length
        ? filtered.map((c) => renderComplaintCard(c, 'department')).join('')
        : '<p class="muted">No assigned complaints match your filters.</p>';
    }

    function render() {
      const state = store.load();
      const user = state.session ? state.users.find((u) => u.username === state.session.username) : null;

      $('auth-view').classList.toggle('hidden', Boolean(user));
      $('user-bar').classList.toggle('hidden', !user);
      $('student-view').classList.toggle('hidden', !user || user.role !== 'student');
      $('admin-view').classList.toggle('hidden', !user || user.role !== 'admin');
      $('dept-view').classList.toggle('hidden', !user || user.role !== 'department');

      if (!user) return;

      const roleLabel = user.role === 'department' ? `${user.department} Dept` : user.role.toUpperCase();
      $('user-badge').textContent = `${user.name} (${roleLabel})`;

      if (user.role === 'student') renderStudentView(state);
      else if (user.role === 'admin') renderAdminView(state);
      else if (user.role === 'department') renderDeptView(user);
    }

    // Auth tabs & forms
    $('tab-login').addEventListener('click', () => {
      $('tab-login').classList.add('active');
      $('tab-register').classList.remove('active');
      $('login-form').classList.remove('hidden');
      $('register-form').classList.add('hidden');
    });

    $('tab-register').addEventListener('click', () => {
      $('tab-register').classList.add('active');
      $('tab-login').classList.remove('active');
      $('register-form').classList.remove('hidden');
      $('login-form').classList.add('hidden');
    });

    $('login-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = store.login($('login-username').value, $('login-password').value);
      if (!res.ok) return showToast(res.error, true);
      e.target.reset();
      showToast(`Signed in as ${res.user.name}.`);
      render();
    });

    $('register-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = store.registerStudent({
        name: $('reg-name').value,
        roll: $('reg-roll').value,
        username: $('reg-username').value,
        password: $('reg-password').value
      });
      if (!res.ok) return showToast(res.error, true);
      e.target.reset();
      showToast(`Welcome, ${res.user.name}! Account created.`);
      render();
    });

    $('logout-btn').addEventListener('click', () => {
      store.logout();
      $('track-result').innerHTML = '<p class="muted">Enter a complaint ID (such as <code>CMP001</code>) to check live status, assigned department, and remarks.</p>';
      showToast('Signed out.');
      render();
    });

    // Student submission & tracking
    $('cmp-category').addEventListener('change', (e) => {
      $('cmp-route-preview').textContent = store.getDepartmentForCategory(e.target.value);
    });

    $('cmp-photo').addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 1500000) {
        showToast('Please choose an image smaller than 1.5 MB.', true);
        e.target.value = '';
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        pendingPhotoDataUrl = reader.result;
        $('cmp-photo-preview').src = pendingPhotoDataUrl;
        $('cmp-photo-preview-wrap').classList.remove('hidden');
      };
      reader.readAsDataURL(file);
    });

    $('cmp-photo-clear').addEventListener('click', () => {
      pendingPhotoDataUrl = '';
      $('cmp-photo').value = '';
      $('cmp-photo-preview-wrap').classList.add('hidden');
    });

    $('complaint-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = store.submitComplaint({
        title: $('cmp-title').value,
        category: $('cmp-category').value,
        priority: $('cmp-priority').value,
        description: $('cmp-desc').value,
        photo: pendingPhotoDataUrl,
        anonymous: $('cmp-anonymous').checked
      });
      if (!res.ok) return showToast(res.error, true);
      e.target.reset();
      pendingPhotoDataUrl = '';
      $('cmp-photo-preview-wrap').classList.add('hidden');
      showToast(`Complaint ${res.complaint.id} submitted to ${res.complaint.department}.`);
      render();
    });

    $('track-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const cmp = store.trackComplaintById($('track-id-input').value);
      if (!cmp) {
        $('track-result').innerHTML = '<p class="muted">No complaint found with that ID.</p>';
        return;
      }
      $('track-result').innerHTML = `
        <div class="complaint-item">
          <div class="cmp-top">
            <div><span class="cmp-id">${escapeHtml(cmp.id)}</span><span class="cmp-title">${escapeHtml(cmp.title)}</span></div>
            <div class="badges">
              <span class="badge priority-${escapeHtml(cmp.priority)}">${escapeHtml(cmp.priority)}</span>
              <span class="badge ${statusClass(cmp.status)}">${escapeHtml(cmp.status)}</span>
            </div>
          </div>
          <div class="cmp-meta">
            <span><strong>Dept:</strong> ${escapeHtml(cmp.department)}</span>
            <span><strong>Category:</strong> ${escapeHtml(cmp.category)}</span>
            <span><strong>Student:</strong> ${escapeHtml(cmp.studentLabel)}</span>
          </div>
          ${renderRemarksHtml(cmp.remarks)}
        </div>
      `;
    });

    // Filters
    ['student-filter-status', 'admin-filter-dept', 'admin-filter-priority', 'admin-filter-status', 'dept-filter-priority', 'dept-filter-status']
      .forEach((id) => $(id).addEventListener('change', render));
    ['admin-search', 'dept-search']
      .forEach((id) => $(id).addEventListener('input', render));

    // Admin categories
    $('category-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const res = store.addCategory($('new-cat-name').value, $('new-cat-dept').value);
      if (!res.ok) return showToast(res.error, true);
      e.target.reset();
      showToast('Category added.');
      render();
    });

    // Delegated card actions (advance, reassign, feedback, reopen, remove-cat)
    document.addEventListener('submit', (e) => {
      const form = e.target;
      const type = form.dataset.form;
      if (!type) return;
      e.preventDefault();
      const id = form.dataset.id;

      if (type === 'advance') {
        const res = store.advanceComplaintStatus(id, form.dataset.next, form.elements.remark.value);
        if (!res.ok) return showToast(res.error, true);
        showToast(`${id} marked ${res.complaint.status}.`);
        render();
      } else if (type === 'feedback') {
        const res = store.submitFeedback(id, form.elements.rating.value, form.elements.comment.value);
        if (!res.ok) return showToast(res.error, true);
        showToast(`Feedback saved for ${id}.`);
        render();
      } else if (type === 'reopen') {
        const res = store.reopenComplaint(id, form.elements.reason.value);
        if (!res.ok) return showToast(res.error, true);
        showToast(`${id} reopened and set to Pending.`);
        render();
      }
    });

    document.addEventListener('change', (e) => {
      const el = e.target;
      if (el.dataset.action === 'reassign') {
        const res = store.reassignDepartment(el.dataset.id, el.value);
        if (!res.ok) return showToast(res.error, true);
        showToast(`${el.dataset.id} reassigned to ${el.value}.`);
        render();
      }
    });

    document.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      if (btn.dataset.action === 'toggle-reopen') {
        const form = document.querySelector(`form[data-form="reopen"][data-id="${btn.dataset.id}"]`);
        if (form) form.classList.toggle('hidden');
      } else if (btn.dataset.action === 'remove-cat') {
        const res = store.removeCategory(btn.dataset.cat);
        if (!res.ok) return showToast(res.error, true);
        showToast('Category removed.');
        render();
      }
    });

    render();
  }

  if (typeof root.document !== 'undefined' && typeof root.localStorage !== 'undefined') {
    root.document.addEventListener('DOMContentLoaded', initUI);
  }

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { createStore, STATUS_FLOW, DEPARTMENTS, DEFAULT_CATEGORIES };
  }
  root.SCMS_createStore = createStore;
})(typeof window !== 'undefined' ? window : globalThis);
