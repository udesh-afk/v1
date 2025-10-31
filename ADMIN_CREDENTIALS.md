# Admin Panel Credentials - Updated October 28, 2025

## 🔐 Super Admin Credentials (Central Admin Panel)

**Updated:** October 28, 2025 - Password reset for production access

### Login Information
```
URL: https://app.mapservices.in/admin
Email: admin@mapservices.in
Password: Admin@12345
```

### Step-by-Step Login
1. Navigate to: `https://app.mapservices.in/admin`
2. You will be redirected to the login page
3. Enter credentials:
   - **Email**: `admin@mapservices.in`
   - **Password**: `Admin@12345`
4. Click "Sign in"
5. You should now be logged in to the admin dashboard

---

## 📋 Tenant Rector Credentials

### By Institution

**St. Xavier's College of Engineering (STXAV)**
```
URL: https://stxaviers.mapservices.in/rector
Login Method: OTP or credentials
```

**NITK (NITKT)**
```
URL: https://nitkota.mapservices.in/rector
Login Method: OTP or credentials
```

**Christ University (CHRUN)**
```
URL: https://christuniv.mapservices.in/rector
Login Method: OTP or credentials
```

**Anna University (ANUN)**
```
URL: https://annauniv.mapservices.in/rector
Login Method: OTP or credentials
```

**Delhi College of Arts (DLART)**
```
URL: https://delhiarts.mapservices.in/rector
Login Method: OTP or credentials
```

---

## 🎓 Campus Manager & Student Credentials

Access via tenant subdomains:
```
Campus Manager: https://{tenant}.mapservices.in/campus-manager
Student App API: https://{tenant}.mapservices.in/api/v1
```

Use OTP login for rector and campus manager roles.

---

## ⚠️ Important Notes

1. **Central vs Tenant Domains**
   - Central Admin: `app.mapservices.in/admin`
   - Tenant Rector: `{tenant}.mapservices.in/rector`
   - Tenant Campus Manager: `{tenant}.mapservices.in/campus-manager`

2. **Password Security**
   - Store credentials securely
   - Change password after first login
   - Use strong passwords in production
   - Never commit credentials to Git

3. **If You Forget the Password**
   - Contact DevOps team to reset
   - Or access the database directly (AWS RDS)
   - Use: `admin@mapservices.in` email to identify user

4. **Troubleshooting**
   - If "Invalid credentials" error: Verify email and password
   - If login page won't load: Check domain configuration
   - If redirects loop: Clear browser cookies
   - If 500 error: Check Laravel logs: `docker logs map-hms-app`

---

## 🔄 Password Reset Procedure

If you need to reset the password again:

```bash
# SSH to AWS instance
ssh -i map-hms-key.pem ec2-user@13.60.92.37

# Run the reset script
sudo docker exec map-hms-app php -r '
$hash = password_hash("NewPassword@123", PASSWORD_BCRYPT, ["cost" => 12]);
$pdo = new \PDO("pgsql:host=map-hms-db.cluster-c9iwqm6g8hmt.eu-north-1.rds.amazonaws.com;dbname=map_hms_central;user=map_hms_user;password=a201be1M");
$stmt = $pdo->prepare("UPDATE users SET password = ? WHERE email = ? AND kind = ?");
$stmt->execute([$hash, "admin@mapservices.in", "SuperAdmin"]);
echo "✅ Password reset to: NewPassword@123\n";
'
```

---

## 📞 Quick Reference

| Item | Value |
|------|-------|
| Admin Email | `admin@mapservices.in` |
| Admin Password | `Admin@12345` |
| Admin URL | `https://app.mapservices.in/admin` |
| Tenants | 5 (STXAV, NITKT, CHRUN, ANUN, DLART) |
| Sample Data | 250+ students, 15+ hostels |
| Database | PostgreSQL on AWS RDS |
| Container | map-hms-app |

---

**Last Updated:** October 28, 2025  
**Status:** ✅ Active and Verified  
**Next Review:** As needed or after security updates

