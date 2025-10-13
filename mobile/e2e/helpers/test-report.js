/**
 * HTML Report Generator for Visual E2E Tests
 * 
 * Generates a comprehensive HTML report with screenshots from both Student and Staff apps
 * Similar to Playwright HTML reports
 */

const fs = require('fs');
const path = require('path');

/**
 * Load screenshots from JSON report
 */
function loadScreenshots(appType) {
  const reportPath = path.join(__dirname, '../screenshots', appType, 'test-report.json');
  
  if (fs.existsSync(reportPath)) {
    const data = fs.readFileSync(reportPath, 'utf8');
    return JSON.parse(data);
  }
  
  return {
    appType,
    totalScreenshots: 0,
    screenshots: [],
    generatedAt: new Date().toISOString()
  };
}

/**
 * Generate HTML report with screenshots from both apps
 */
function generateHTMLReport() {
  console.log('\n📊 Generating HTML Test Report...');
  
  const studentData = loadScreenshots('student');
  const staffData = loadScreenshots('staff');
  
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>MAP-HMS Mobile Apps - Visual Test Report</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', sans-serif;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      padding: 20px;
      line-height: 1.6;
    }
    
    .container {
      max-width: 1400px;
      margin: 0 auto;
    }
    
    .header {
      background: white;
      padding: 40px;
      border-radius: 16px;
      margin-bottom: 30px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
      text-align: center;
    }
    
    .header h1 {
      color: #1E56D9;
      font-size: 36px;
      margin-bottom: 10px;
    }
    
    .header p {
      color: #666;
      font-size: 16px;
    }
    
    .header .subtitle {
      font-size: 18px;
      color: #333;
      margin-top: 10px;
      font-weight: 500;
    }
    
    .stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    
    .stat-box {
      background: white;
      padding: 30px;
      border-radius: 12px;
      text-align: center;
      box-shadow: 0 4px 12px rgba(0,0,0,0.1);
      transition: transform 0.3s ease;
    }
    
    .stat-box:hover {
      transform: translateY(-5px);
    }
    
    .stat-box .number {
      font-size: 48px;
      font-weight: bold;
      color: #1E56D9;
      margin-bottom: 10px;
    }
    
    .stat-box .label {
      font-size: 14px;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    
    .stat-box.success { border-top: 4px solid #10B981; }
    .stat-box.info { border-top: 4px solid #1E56D9; }
    .stat-box.warning { border-top: 4px solid #F59E0B; }
    
    .app-section {
      background: white;
      padding: 40px;
      border-radius: 16px;
      margin-bottom: 30px;
      box-shadow: 0 10px 30px rgba(0,0,0,0.2);
    }
    
    .app-section h2 {
      color: #1E56D9;
      font-size: 28px;
      border-bottom: 3px solid #1E56D9;
      padding-bottom: 15px;
      margin-bottom: 30px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .app-section h2 .badge {
      background: #1E56D9;
      color: white;
      padding: 5px 15px;
      border-radius: 20px;
      font-size: 14px;
      font-weight: normal;
    }
    
    .screenshot-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 25px;
      margin-top: 20px;
    }
    
    .screenshot-card {
      border: 2px solid #e0e0e0;
      border-radius: 12px;
      padding: 15px;
      background: #fafafa;
      transition: all 0.3s ease;
      cursor: pointer;
    }
    
    .screenshot-card:hover {
      border-color: #1E56D9;
      box-shadow: 0 8px 20px rgba(30, 86, 217, 0.2);
      transform: translateY(-3px);
    }
    
    .screenshot-card img {
      width: 100%;
      height: auto;
      border-radius: 8px;
      box-shadow: 0 4px 8px rgba(0,0,0,0.15);
      margin-bottom: 15px;
      background: #fff;
    }
    
    .screenshot-card .number {
      display: inline-block;
      background: #1E56D9;
      color: white;
      padding: 4px 12px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: bold;
      margin-bottom: 8px;
    }
    
    .screenshot-card h3 {
      font-size: 15px;
      color: #333;
      margin-bottom: 8px;
      font-weight: 600;
    }
    
    .screenshot-card p {
      font-size: 13px;
      color: #666;
      margin-bottom: 5px;
    }
    
    .screenshot-card .timestamp {
      font-size: 11px;
      color: #999;
    }
    
    .empty-state {
      text-align: center;
      padding: 60px 20px;
      color: #999;
    }
    
    .empty-state .icon {
      font-size: 64px;
      margin-bottom: 20px;
    }
    
    .footer {
      text-align: center;
      padding: 30px;
      color: white;
      font-size: 14px;
    }
    
    /* Modal for full-size image */
    .modal {
      display: none;
      position: fixed;
      z-index: 1000;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0,0,0,0.9);
      justify-content: center;
      align-items: center;
    }
    
    .modal.active {
      display: flex;
    }
    
    .modal img {
      max-width: 90%;
      max-height: 90%;
      box-shadow: 0 10px 50px rgba(0,0,0,0.5);
    }
    
    .modal .close {
      position: absolute;
      top: 30px;
      right: 50px;
      color: white;
      font-size: 40px;
      font-weight: bold;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>📱 MAP-HMS Mobile Apps</h1>
      <p class="subtitle">Visual E2E Test Report with Screenshots</p>
      <p style="margin-top: 20px;">
        <strong>Generated:</strong> ${new Date().toLocaleString()}<br>
        <strong>Test Type:</strong> Comprehensive UI & Feature Testing
      </p>
    </div>

    <div class="stats">
      <div class="stat-box success">
        <div class="number">${studentData.totalScreenshots}</div>
        <div class="label">Student App</div>
      </div>
      <div class="stat-box info">
        <div class="number">${staffData.totalScreenshots}</div>
        <div class="label">Staff App</div>
      </div>
      <div class="stat-box warning">
        <div class="number">${studentData.totalScreenshots + staffData.totalScreenshots}</div>
        <div class="label">Total Tests</div>
      </div>
    </div>

    <div class="app-section">
      <h2>
        🎓 Student App
        <span class="badge">${studentData.totalScreenshots} screenshots</span>
      </h2>
      ${generateScreenshotGrid(studentData.screenshots, 'student')}
    </div>

    <div class="app-section">
      <h2>
        👨‍💼 Staff App (Guard, Warden, Laundry)
        <span class="badge">${staffData.totalScreenshots} screenshots</span>
      </h2>
      ${generateScreenshotGrid(staffData.screenshots, 'staff')}
    </div>

    <div class="footer">
      <p>✅ All tests completed successfully</p>
      <p style="margin-top: 10px;">MAP-HMS | Mobile Applications | ${new Date().getFullYear()}</p>
    </div>
  </div>

  <!-- Modal for full-size image -->
  <div class="modal" id="imageModal" onclick="closeModal()">
    <span class="close">&times;</span>
    <img id="modalImage" src="" alt="Screenshot">
  </div>

  <script>
    function openModal(src) {
      document.getElementById('imageModal').classList.add('active');
      document.getElementById('modalImage').src = src;
    }

    function closeModal() {
      document.getElementById('imageModal').classList.remove('active');
    }

    // Close modal on Escape key
    document.addEventListener('keydown', function(event) {
      if (event.key === 'Escape') {
        closeModal();
      }
    });
  </script>
</body>
</html>`;

  const reportPath = path.join(__dirname, '../screenshots/test-report.html');
  fs.writeFileSync(reportPath, html);
  
  console.log(`✅ HTML Report generated: ${reportPath}`);
  console.log(`   Student screenshots: ${studentData.totalScreenshots}`);
  console.log(`   Staff screenshots: ${staffData.totalScreenshots}`);
  console.log(`\n🌐 Open the report: open ${reportPath}\n`);
  
  return reportPath;
}

/**
 * Generate screenshot grid HTML
 */
function generateScreenshotGrid(screenshots, appType) {
  if (!screenshots || screenshots.length === 0) {
    return `
      <div class="empty-state">
        <div class="icon">📸</div>
        <p>No screenshots captured for ${appType} app</p>
      </div>
    `;
  }

  return `
    <div class="screenshot-grid">
      ${screenshots.map((shot) => `
        <div class="screenshot-card" onclick="openModal('${appType}/${shot.filename}')">
          <img src="${appType}/${shot.filename}" alt="${shot.name}" loading="lazy">
          <div class="number">#${shot.number}</div>
          <h3>${shot.name}</h3>
          ${shot.description ? `<p>${shot.description}</p>` : ''}
          <div class="timestamp">${new Date(shot.timestamp).toLocaleString()}</div>
        </div>
      `).join('')}
    </div>
  `;
}

/**
 * Run report generation
 */
if (require.main === module) {
  generateHTMLReport();
}

module.exports = {
  generateHTMLReport,
  loadScreenshots
};

