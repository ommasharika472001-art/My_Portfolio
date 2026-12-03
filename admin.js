const backendStatus = document.getElementById('backendStatus');
const totalProjects = document.getElementById('totalProjects');
const totalMessages = document.getElementById('totalMessages');
const projectTable = document.getElementById('adminProjectTable');

async function checkBackend() {
  try {
    const response = await fetch('http://localhost:5000/api/health');
    const data = await response.json();
    if (backendStatus) {
      backendStatus.textContent = response.ok && data.status === 'ok'
        ? data.firebaseConfigured ? 'Live' : 'Firebase setup needed'
        : 'Offline';
    }
  } catch (error) {
    if (backendStatus) backendStatus.textContent = 'Offline';
  }
}

async function loadAdminData() {
  try {
    const [projectsRes, contactCountRes] = await Promise.all([
      fetch('http://localhost:5000/api/projects'),
      fetch('http://localhost:5000/api/contact-message-count')
    ]);

    if (!projectsRes.ok) {
      throw new Error('Admin data unavailable');
    }

    const projectsData = await projectsRes.json();
    const contactData = contactCountRes.ok ? await contactCountRes.json() : { count: 0 };

    const items = projectsData.projects || [];
    if (totalProjects) totalProjects.textContent = String(items.length);
    if (totalMessages) totalMessages.textContent = String(contactData.count || 0);

    if (projectTable) {
      projectTable.innerHTML = items.length === 0
        ? '<div class="empty-state">No project submissions yet.</div>'
        : `
          <table class="data-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Category</th>
                <th>Summary</th>
                <th>URL</th>
              </tr>
            </thead>
            <tbody>
              ${items.map((item) => `
                <tr>
                  <td>${item.title}</td>
                  <td>${item.category}</td>
                  <td>${item.description}</td>
                  <td>${item.demoUrl ? `<a href="${item.demoUrl}" target="_blank" rel="noreferrer">Open</a>` : '—'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `;
    }
  } catch (error) {
    if (totalProjects) totalProjects.textContent = '0';
    if (totalMessages) totalMessages.textContent = '0';
    if (projectTable) {
      projectTable.innerHTML = '<div class="empty-state">Backend is offline. Demo data will appear when the server is running.</div>';
    }
  }
}

checkBackend();
loadAdminData();
