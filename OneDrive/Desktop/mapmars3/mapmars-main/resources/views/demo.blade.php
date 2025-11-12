<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>MAP-HMS Demo Environment</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            display: flex;
            align-items: center;
            justify-content: center;
            padding: 20px;
        }
        .container {
            background: white;
            border-radius: 16px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            max-width: 900px;
            width: 100%;
            padding: 40px;
        }
        h1 {
            color: #1E56D9;
            font-size: 2.5rem;
            margin-bottom: 10px;
        }
        .subtitle {
            color: #666;
            font-size: 1.1rem;
            margin-bottom: 30px;
        }
        .section {
            margin-bottom: 30px;
        }
        .section h2 {
            color: #333;
            font-size: 1.5rem;
            margin-bottom: 15px;
            padding-bottom: 10px;
            border-bottom: 2px solid #e5e7eb;
        }
        .links {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
            gap: 15px;
        }
        .link-card {
            background: #f9fafb;
            border: 2px solid #e5e7eb;
            border-radius: 12px;
            padding: 20px;
            text-decoration: none;
            color: #333;
            transition: all 0.3s ease;
        }
        .link-card:hover {
            border-color: #1E56D9;
            background: #eff6ff;
            transform: translateY(-2px);
            box-shadow: 0 4px 12px rgba(30, 86, 217, 0.1);
        }
        .link-card h3 {
            color: #1E56D9;
            font-size: 1.2rem;
            margin-bottom: 8px;
        }
        .link-card p {
            color: #666;
            font-size: 0.9rem;
        }
        .credentials {
            background: #fef3c7;
            border-left: 4px solid #f59e0b;
            padding: 15px;
            margin-top: 15px;
            border-radius: 8px;
        }
        .credentials strong {
            color: #92400e;
        }
        .api-info {
            background: #f3f4f6;
            border-radius: 8px;
            padding: 15px;
            font-family: 'Courier New', monospace;
            font-size: 0.9rem;
        }
        .badge {
            display: inline-block;
            background: #10b981;
            color: white;
            padding: 4px 12px;
            border-radius: 12px;
            font-size: 0.85rem;
            font-weight: 600;
            margin-left: 10px;
        }
        .commands {
            background: #1f2937;
            color: #f9fafb;
            border-radius: 8px;
            padding: 20px;
            font-family: 'Courier New', monospace;
            margin-top: 15px;
        }
        .commands .cmd {
            color: #60a5fa;
            margin: 8px 0;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🏢 MAP-HMS Demo</h1>
        <p class="subtitle">Hostel Management System - Interactive Demo Environment <span class="badge">v1.3</span></p>

        <div class="section">
            <h2>🌐 Web Panels</h2>
            <div class="links">
                <a href="/admin" class="link-card">
                    <h3>Admin Panel</h3>
                    <p>Super Admin - Full system access</p>
                </a>
                <a href="/campus-manager" class="link-card">
                    <h3>Campus Manager</h3>
                    <p>Operations, imports, dashboards</p>
                </a>
            </div>
            <div class="credentials">
                <strong>Login:</strong> super@demo.map.ac.in / campus@demo.map.ac.in<br>
                <strong>Password:</strong> demo123
            </div>
        </div>

        <div class="section">
            <h2>🔌 API Access</h2>
            <div class="api-info">
                <strong>Base URL:</strong> {{ url('/api/v1') }}<br>
                <strong>Auth:</strong> POST /auth/login (phone + password)<br>
                <strong>Postman:</strong> <a href="/docs/postman/MAP-HMS_Demo.postman_collection.json" style="color: #1E56D9;">Download Collection</a>
            </div>
        </div>

        <div class="section">
            <h2>📱 Mobile App</h2>
            <p style="margin-bottom: 15px;">React Native Guard App configured for demo data</p>
            <div class="commands">
                <div class="cmd">$ cd mobile && npm start</div>
                <div class="cmd" style="margin-top: 15px;">Login: guard@demo.map.ac.in / demo123</div>
                <div class="cmd">Device: DEMO-TABLET-01</div>
            </div>
        </div>

        <div class="section">
            <h2>🛠️ Quick Commands</h2>
            <div class="commands">
                <div class="cmd">$ make demo           # Reset with demo data</div>
                <div class="cmd">$ make print-creds   # Show all credentials</div>
                <div class="cmd">$ make review         # Generate reports</div>
                <div class="cmd">$ make api            # Start API server</div>
            </div>
        </div>

        <div class="section">
            <h2>📚 Documentation</h2>
            <div class="links">
                <a href="/docs/QUICK_START.md" class="link-card">
                    <h3>Quick Start</h3>
                    <p>3-minute getting started guide</p>
                </a>
                <a href="/docs/demo/DemoGuide_v1.3.md" class="link-card">
                    <h3>Demo Guide</h3>
                    <p>Role-based tours & scenarios</p>
                </a>
                <a href="/docs/review/REVIEW_SUMMARY.md" class="link-card">
                    <h3>Review Summary</h3>
                    <p>Readiness assessment & gaps</p>
                </a>
            </div>
        </div>

        <div class="credentials" style="background: #dbeafe; border-color: #3b82f6;">
            <strong style="color: #1e40af;">📧 Demo Credentials:</strong><br>
            All staff accounts use password <strong>demo123</strong><br>
            150 students per hostel | 40 out-passes today | Full operational data<br>
            <a href="/docs/demo/DemoCredentials_v1.3.md" style="color: #1E56D9; text-decoration: underline;">View all credentials →</a>
        </div>
    </div>
</body>
</html>

