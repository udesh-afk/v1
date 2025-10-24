# Subdomain Setup Instructions

**Action Required**: You need to manually add these lines to `/etc/hosts`

## Step 1: Edit /etc/hosts

Open Terminal and run:
```bash
sudo nano /etc/hosts
```

## Step 2: Add These Lines

Add these lines to the end of the file:
```
127.0.0.1 admin.localhost
127.0.0.1 demo-college.localhost
127.0.0.1 another-college.localhost
```

## Step 3: Save and Exit

- Press `Ctrl + X`
- Press `Y` to confirm
- Press `Enter` to save

## Step 4: Verify

Test the configuration:
```bash
ping admin.localhost
ping demo-college.localhost
```

Both should respond from `127.0.0.1`

## Step 5: Flush DNS Cache (if needed)

```bash
sudo dscacheutil -flushcache
sudo killall -HUP mDNSResponder
```

---

**After completing this setup, you can access:**
- Super Admin: http://admin.localhost:8000/admin
- Rector: http://demo-college.localhost:8000/rector
- Campus Manager: http://demo-college.localhost:8000/campus-manager
- College Management: http://demo-college.localhost:8000/college-mgmt


