# Veterinary Clinic Platform - Detailed Security Architecture

## Architecture Overview

This document provides a comprehensive security architecture for the veterinary clinic platform, implementing defense-in-depth principles across all layers.

---

## 1. Network Security Architecture

### 1.1 Cloud Infrastructure Layout (AWS Example)

```
┌─────────────────────────────────────────────────────────────┐
│                        Internet                              │
└────────────────────────┬────────────────────────────────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │   CloudFront CDN     │
              │   (Static Assets)    │
              │   + WAF Rules        │
              └──────────┬───────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │  Application Load    │
              │    Balancer (ALB)    │
              │  - TLS Termination   │
              │  - SSL Certificate   │
              └──────────┬───────────┘
                         │
         ┌───────────────┴───────────────┐
         │                               │
         ▼                               ▼
┌────────────────┐            ┌────────────────┐
│  Public Subnet │            │  Public Subnet │
│   (AZ-1)       │            │   (AZ-2)       │
│                │            │                │
│  NAT Gateway   │            │  NAT Gateway   │
└────────┬───────┘            └────────┬───────┘
         │                               │
         ▼                               ▼
┌────────────────┐            ┌────────────────┐
│ Private Subnet │            │ Private Subnet │
│   (AZ-1)       │            │   (AZ-2)       │
│                │            │                │
│  App Servers   │            │  App Servers   │
│  - Auto Scaling│            │  - Auto Scaling│
│  - API Backend │            │  - API Backend │
└────────┬───────┘            └────────┬───────┘
         │                               │
         └───────────────┬───────────────┘
                         │
                         ▼
              ┌──────────────────────┐
              │  Private DB Subnet   │
              │                      │
              │  RDS PostgreSQL      │
              │  - Multi-AZ          │
              │  - Encryption at rest│
              │  - Auto Backups      │
              └──────────────────────┘
```

### 1.2 Security Groups Configuration

**ALB Security Group**
```yaml
Inbound Rules:
  - Port 443 (HTTPS): 0.0.0.0/0
  - Port 80 (HTTP): 0.0.0.0/0 (redirect to 443)
Outbound Rules:
  - Port 3000-8000: App Server SG only
```

**Application Server Security Group**
```yaml
Inbound Rules:
  - Port 3000-8000: ALB Security Group only
  - Port 22 (SSH): Bastion Host SG only
Outbound Rules:
  - Port 443: 0.0.0.0/0 (external API calls)
  - Port 5432: Database Security Group
  - Port 587/465: Email service (SES/SMTP)
```

**Database Security Group**
```yaml
Inbound Rules:
  - Port 5432: App Server SG only
Outbound Rules:
  - None (database should not initiate outbound)
```

**Bastion Host Security Group**
```yaml
Inbound Rules:
  - Port 22: Company IP ranges only
Outbound Rules:
  - Port 22: App Server SG, DB SG
```

### 1.3 Web Application Firewall (WAF)

**AWS WAF Rules to Implement:**
- SQL Injection protection
- XSS protection
- Rate limiting (100 requests/minute per IP)
- Geographic restrictions (if applicable)
- Known bad inputs blocking
- Bot detection and mitigation

---

## 2. Application Security Architecture

### 2.1 Authentication & Authorization Flow

```
┌─────────────┐
│   Client    │
│  (Browser)  │
└──────┬──────┘
       │
       │ 1. Login Request (username/password)
       ▼
┌─────────────────────┐
│   API Gateway       │
│   - Rate Limiting   │
│   - CORS Validation │
└──────┬──────────────┘
       │
       │ 2. Forward to Auth Service
       ▼
┌─────────────────────┐
│  Auth Service       │
│  - Verify Password  │
│  - Check MFA Status │
└──────┬──────────────┘
       │
       │ 3a. Password Valid
       ▼
┌─────────────────────┐
│  MFA Verification   │
│  - TOTP Challenge   │
│  - SMS/Email OTP    │
└──────┬──────────────┘
       │
       │ 3b. MFA Valid
       ▼
┌─────────────────────┐
│  Token Service      │
│  - Generate JWT     │
│  - Set Expiration   │
│  - Include Claims   │
└──────┬──────────────┘
       │
       │ 4. Return JWT + Refresh Token
       ▼
┌─────────────────────┐
│   Client Receives   │
│   - Access Token    │
│   - Refresh Token   │
└──────┬──────────────┘
       │
       │ 5. Subsequent Requests (with JWT)
       ▼
┌─────────────────────┐
│  RBAC Middleware    │
│  - Verify JWT       │
│  - Check Expiration │
│  - Extract Roles    │
│  - Verify Permission│
└──────┬──────────────┘
       │
       │ 6. Access Granted
       ▼
┌─────────────────────┐
│  Protected Resource │
│  - Audit Log Entry  │
│  - Return Data      │
└─────────────────────┘
```

### 2.2 JWT Token Structure

**Access Token (Short-lived: 15 minutes)**
```json
{
  "header": {
    "alg": "RS256",
    "typ": "JWT",
    "kid": "key-2026-01"
  },
  "payload": {
    "sub": "user-uuid-12345",
    "iat": 1706287871,
    "exp": 1706288771,
    "clinic_id": "clinic-uuid-67890",
    "roles": ["veterinarian"],
    "permissions": [
      "medical_records:read",
      "medical_records:write",
      "appointments:manage"
    ],
    "mfa_verified": true
  },
  "signature": "..."
}
```

**Refresh Token (Long-lived: 7 days)**
- Stored in HttpOnly, Secure, SameSite=Strict cookie
- Single-use (rotation on refresh)
- Revocable via database
- Tied to specific device/session

### 2.3 Role-Based Access Control (RBAC) Matrix

| Resource | ClinicAdmin | Veterinarian | Technician | Receptionist | PetOwner |
|----------|------------|--------------|------------|--------------|----------|
| **Medical Records** |
| Create | ✓ | ✓ | ✓* | ✗ | ✗ |
| Read All | ✓ | ✓ | ✓* | ✗ | ✗ |
| Read Shared | ✗ | ✗ | ✗ | ✗ | ✓** |
| Update | ✓ | ✓ | ✓* | ✗ | ✗ |
| Delete | ✓ | ✓ | ✗ | ✗ | ✗ |
| Share with Owner | ✓ | ✓ | ✗ | ✗ | ✗ |
| **Appointments** |
| Create | ✓ | ✓ | ✓ | ✓ | ✓*** |
| Read All | ✓ | ✓ | ✓ | ✓ | ✗ |
| Read Own | ✗ | ✗ | ✗ | ✗ | ✓ |
| Update | ✓ | ✓ | ✓ | ✓ | ✓*** |
| Cancel | ✓ | ✓ | ✓ | ✓ | ✓*** |
| **Invoices** |
| Create | ✓ | ✓ | ✗ | ✓ | ✗ |
| Read All | ✓ | ✓ | ✗ | ✓ | ✗ |
| Read Own | ✗ | ✗ | ✗ | ✗ | ✓ |
| Process Payment | ✓ | ✗ | ✗ | ✓ | ✓ |
| **User Management** |
| Create Staff | ✓ | ✗ | ✗ | ✗ | ✗ |
| Update Roles | ✓ | ✗ | ✗ | ✗ | ✗ |
| Deactivate Staff | ✓ | ✗ | ✗ | ✗ | ✗ |

*Technicians may have restricted access based on clinic policy  
**PetOwners only see records marked as `is_shared_with_owner: true`  
***PetOwners only for their own appointments

---

## 3. Data Security Architecture

### 3.1 Encryption Strategy

#### 3.1.1 Data at Rest Encryption

**Database Level (PostgreSQL)**
```sql
-- Transparent Data Encryption (TDE) enabled at cluster level
-- All data files, temp files, and WAL logs encrypted

-- Additional column-level encryption for ultra-sensitive fields
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Example: Encrypted medical notes
CREATE TABLE medical_records (
    record_id UUID PRIMARY KEY,
    pet_id UUID NOT NULL,
    vet_id UUID NOT NULL,
    created_at TIMESTAMP NOT NULL,
    -- Encrypted fields stored as bytea
    clinical_notes_encrypted BYTEA,
    diagnosis_encrypted BYTEA,
    treatment_plan_encrypted BYTEA,
    is_shared_with_owner BOOLEAN DEFAULT FALSE,
    encryption_key_id VARCHAR(50) NOT NULL
);
```

**Application-Level Encryption Service**
```python
# Encryption wrapper using AWS KMS
from cryptography.fernet import Fernet
import boto3

class EncryptionService:
    def __init__(self):
        self.kms_client = boto3.client('kms')
        self.key_id = 'arn:aws:kms:region:account:key/...'
        
    def encrypt_field(self, plaintext: str, context: dict) -> bytes:
        """
        Encrypt sensitive field using envelope encryption
        
        Args:
            plaintext: The data to encrypt
            context: Encryption context for audit (e.g., {"record_id": "...", "field": "clinical_notes"})
        
        Returns:
            Encrypted bytes
        """
        # Generate data encryption key from KMS
        response = self.kms_client.generate_data_key(
            KeyId=self.key_id,
            KeySpec='AES_256',
            EncryptionContext=context
        )
        
        # Encrypt data with DEK
        plaintext_key = response['Plaintext']
        encrypted_key = response['CiphertextBlob']
        
        fernet = Fernet(base64.urlsafe_b64encode(plaintext_key[:32]))
        encrypted_data = fernet.encrypt(plaintext.encode())
        
        # Return encrypted_key + encrypted_data
        return encrypted_key + b'::' + encrypted_data
    
    def decrypt_field(self, encrypted_data: bytes, context: dict) -> str:
        """
        Decrypt sensitive field
        
        Args:
            encrypted_data: Encrypted bytes (encrypted_key::encrypted_data)
            context: Same encryption context used during encryption
        
        Returns:
            Decrypted plaintext
        """
        encrypted_key, ciphertext = encrypted_data.split(b'::', 1)
        
        # Decrypt the data encryption key using KMS
        response = self.kms_client.decrypt(
            CiphertextBlob=encrypted_key,
            EncryptionContext=context
        )
        
        plaintext_key = response['Plaintext']
        
        # Decrypt the data
        fernet = Fernet(base64.urlsafe_b64encode(plaintext_key[:32]))
        decrypted_data = fernet.decrypt(ciphertext)
        
        return decrypted_data.decode()
```

**Fields Requiring Encryption:**
- Medical Records: `clinical_notes`, `diagnosis`, `treatment_plan`
- User PII: `email`, `phone`, `address`
- Pet Data: `microchip_id`
- Messages: `message_content`, `attachments`
- Documents: All file content in S3

#### 3.1.2 Data in Transit Encryption

**TLS Configuration**
```nginx
# Nginx SSL Configuration
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers 'ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384';
ssl_prefer_server_ciphers on;
ssl_session_cache shared:SSL:10m;
ssl_session_timeout 10m;
ssl_stapling on;
ssl_stapling_verify on;

# HSTS Header
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
```

**Database Connection Encryption**
```python
# PostgreSQL connection with SSL
DATABASE_CONFIG = {
    'host': 'db.example.com',
    'port': 5432,
    'database': 'vetclinic',
    'user': 'app_user',
    'password': get_secret('db_password'),
    'sslmode': 'require',
    'sslrootcert': '/path/to/ca-cert.pem',
    'sslcert': '/path/to/client-cert.pem',
    'sslkey': '/path/to/client-key.pem'
}
```

### 3.2 Key Management Architecture

```
┌─────────────────────────────────────────────────┐
│              AWS KMS (or equivalent)            │
│                                                 │
│  ┌──────────────────────────────────────────┐  │
│  │  Customer Master Key (CMK)               │  │
│  │  - Automatic rotation every 365 days     │  │
│  │  - Access controlled by IAM policies     │  │
│  │  - CloudTrail logging of all key usage   │  │
│  └──────────────────────────────────────────┘  │
│                      │                          │
│                      ▼                          │
│  ┌──────────────────────────────────────────┐  │
│  │  Data Encryption Keys (DEKs)             │  │
│  │  - Generated per-record or per-session   │  │
│  │  - Encrypted by CMK (envelope encryption)│  │
│  │  - Never stored in plaintext             │  │
│  └──────────────────────────────────────────┘  │
└─────────────────────────────────────────────────┘
                      │
                      ▼
          ┌──────────────────────┐
          │  Application Layer   │
          │  - Encrypts data     │
          │  - Stores encrypted  │
          │    DEK + data        │
          └──────────────────────┘
```

**Key Rotation Policy:**
- CMK: Automatic annual rotation
- DEK: Generated per encryption operation (envelope encryption)
- JWT Signing Keys: Rotated every 90 days
- API Keys: Rotated on compromise or annually

### 3.3 Secrets Management

**AWS Secrets Manager Structure**
```json
{
  "database": {
    "primary": {
      "username": "app_user",
      "password": "...",
      "endpoint": "db.example.com:5432"
    },
    "readonly": {
      "username": "readonly_user",
      "password": "...",
      "endpoint": "db-replica.example.com:5432"
    }
  },
  "stripe": {
    "publishable_key": "pk_live_...",
    "secret_key": "sk_live_...",
    "webhook_secret": "whsec_..."
  },
  "jwt": {
    "private_key": "-----BEGIN PRIVATE KEY-----...",
    "public_key": "-----BEGIN PUBLIC KEY-----...",
    "key_id": "2026-01-v1"
  },
  "twilio": {
    "account_sid": "AC...",
    "auth_token": "...",
    "from_number": "+1..."
  }
}
```

---

## 4. Audit Logging Architecture

### 4.1 Audit Log Data Model

```sql
CREATE TABLE audit_logs (
    log_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMP NOT NULL DEFAULT NOW(),
    
    -- User context
    user_id UUID,
    clinic_id UUID,
    session_id UUID,
    
    -- Request context
    ip_address INET NOT NULL,
    user_agent TEXT,
    request_id UUID,
    
    -- Action details
    action_type VARCHAR(50) NOT NULL, -- 'CREATE', 'READ', 'UPDATE', 'DELETE'
    resource_type VARCHAR(50) NOT NULL, -- 'medical_record', 'user', 'appointment'
    resource_id UUID,
    
    -- Data changes (for UPDATE/DELETE)
    old_values JSONB,
    new_values JSONB,
    
    -- Outcome
    success BOOLEAN NOT NULL,
    error_message TEXT,
    
    -- Immutability
    log_hash VARCHAR(64) NOT NULL, -- SHA-256 of log entry
    previous_log_hash VARCHAR(64), -- Chain to previous log
    
    -- Indices
    CONSTRAINT audit_logs_immutable CHECK (false) -- Prevent updates
);

-- Prevent updates and deletes
CREATE RULE audit_logs_no_update AS ON UPDATE TO audit_logs DO INSTEAD NOTHING;
CREATE RULE audit_logs_no_delete AS ON DELETE TO audit_logs DO INSTEAD NOTHING;

-- Indices for fast querying
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_resource ON audit_logs(resource_type, resource_id);
CREATE INDEX idx_audit_logs_timestamp ON audit_logs(timestamp DESC);
CREATE INDEX idx_audit_logs_action ON audit_logs(action_type);
```

### 4.2 Audit Logging Service

```python
import hashlib
import json
from datetime import datetime

class AuditLogger:
    """
    Immutable audit logging service with hash chaining
    """
    
    def __init__(self, db_connection):
        self.db = db_connection
    
    def log_action(
        self,
        user_id: str,
        clinic_id: str,
        session_id: str,
        ip_address: str,
        user_agent: str,
        action_type: str,
        resource_type: str,
        resource_id: str,
        old_values: dict = None,
        new_values: dict = None,
        success: bool = True,
        error_message: str = None
    ):
        """
        Create an immutable audit log entry with hash chaining
        """
        
        # Get previous log hash for chaining
        previous_hash = self._get_last_log_hash()
        
        # Create log entry
        log_entry = {
            'timestamp': datetime.utcnow().isoformat(),
            'user_id': user_id,
            'clinic_id': clinic_id,
            'session_id': session_id,
            'ip_address': ip_address,
            'user_agent': user_agent,
            'action_type': action_type,
            'resource_type': resource_type,
            'resource_id': resource_id,
            'old_values': old_values,
            'new_values': new_values,
            'success': success,
            'error_message': error_message,
            'previous_log_hash': previous_hash
        }
        
        # Calculate hash of this entry
        log_hash = self._calculate_hash(log_entry)
        log_entry['log_hash'] = log_hash
        
        # Insert into database
        self._insert_log(log_entry)
        
        # Also send to centralized logging (CloudWatch, Datadog)
        self._send_to_monitoring(log_entry)
    
    def _calculate_hash(self, log_entry: dict) -> str:
        """Calculate SHA-256 hash of log entry"""
        # Serialize to consistent JSON
        serialized = json.dumps(log_entry, sort_keys=True)
        return hashlib.sha256(serialized.encode()).hexdigest()
    
    def _get_last_log_hash(self) -> str:
        """Get hash of most recent log entry"""
        query = "SELECT log_hash FROM audit_logs ORDER BY timestamp DESC LIMIT 1"
        result = self.db.execute(query).fetchone()
        return result['log_hash'] if result else '0' * 64
    
    def verify_log_chain(self, start_time: datetime, end_time: datetime) -> bool:
        """
        Verify integrity of audit log chain for a time period
        """
        logs = self.db.execute(
            "SELECT * FROM audit_logs WHERE timestamp BETWEEN %s AND %s ORDER BY timestamp",
            (start_time, end_time)
        ).fetchall()
        
        for i, log in enumerate(logs):
            # Verify hash
            expected_hash = self._calculate_hash(log)
            if log['log_hash'] != expected_hash:
                return False
            
            # Verify chain
            if i > 0:
                if log['previous_log_hash'] != logs[i-1]['log_hash']:
                    return False
        
        return True
```

### 4.3 Events to Audit

**Authentication Events**
- Login attempts (success/failure)
- Logout
- Password changes
- Password reset requests
- MFA enrollment/changes
- Account lockouts
- Session expirations

**Authorization Events**
- Permission denied attempts
- Role changes
- Access to restricted resources

**Data Access Events**
- Medical record: CREATE, READ, UPDATE, DELETE
- Medical record sharing toggle
- Document uploads/downloads
- Pet profile changes
- User PII access

**Administrative Events**
- User account creation/deactivation
- Clinic settings changes
- Staff role assignments
- Data export requests (GDPR)
- Data deletion requests (GDPR)

**Financial Events**
- Invoice creation
- Payment processing
- Refund processing
- Payment method changes

---

## 5. Input Validation & Output Encoding

### 5.1 Input Validation Framework

```python
from typing import Any
import re
from datetime import datetime

class InputValidator:
    """
    Comprehensive input validation to prevent injection attacks
    """
    
    # Validation patterns
    EMAIL_PATTERN = re.compile(r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$')
    PHONE_PATTERN = re.compile(r'^\+?1?\d{9,15}$')
    UUID_PATTERN = re.compile(r'^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$')
    
    @staticmethod
    def validate_email(email: str) -> str:
        """Validate and sanitize email"""
        if not email or len(email) > 254:
            raise ValueError("Invalid email length")
        
        email = email.strip().lower()
        
        if not InputValidator.EMAIL_PATTERN.match(email):
            raise ValueError("Invalid email format")
        
        return email
    
    @staticmethod
    def validate_uuid(uuid_str: str) -> str:
        """Validate UUID format"""
        uuid_str = uuid_str.strip().lower()
        
        if not InputValidator.UUID_PATTERN.match(uuid_str):
            raise ValueError("Invalid UUID format")
        
        return uuid_str
    
    @staticmethod
    def validate_enum(value: str, allowed_values: list) -> str:
        """Validate value against allowed enum"""
        if value not in allowed_values:
            raise ValueError(f"Value must be one of: {allowed_values}")
        return value
    
    @staticmethod
    def sanitize_text(text: str, max_length: int = 5000) -> str:
        """Sanitize user text input"""
        if not text:
            return ""
        
        # Remove null bytes
        text = text.replace('\x00', '')
        
        # Limit length
        if len(text) > max_length:
            raise ValueError(f"Text exceeds maximum length of {max_length}")
        
        # Strip dangerous HTML if not using proper sanitization library
        # In production, use bleach or similar
        return text.strip()
    
    @staticmethod
    def validate_date_range(start: datetime, end: datetime) -> tuple:
        """Validate date range"""
        if start > end:
            raise ValueError("Start date must be before end date")
        
        if (end - start).days > 365:
            raise ValueError("Date range cannot exceed 365 days")
        
        return start, end
```

### 5.2 SQL Injection Prevention

**ALWAYS use parameterized queries:**

```python
# CORRECT - Parameterized query
def get_pet_by_id(pet_id: str):
    query = "SELECT * FROM pets WHERE pet_id = %s"
    result = db.execute(query, (pet_id,))
    return result.fetchone()

# WRONG - String concatenation (NEVER DO THIS)
def get_pet_by_id_UNSAFE(pet_id: str):
    query = f"SELECT * FROM pets WHERE pet_id = '{pet_id}'"  # VULNERABLE!
    result = db.execute(query)
    return result.fetchone()
```

**ORM Usage (Django Example):**
```python
from django.db.models import Q

# Safe ORM query
pets = Pet.objects.filter(
    clinic_id=clinic_id,
    is_active=True
).select_related('owner')

# Complex filtering - still safe
search_query = request.GET.get('search', '')
pets = Pet.objects.filter(
    Q(name__icontains=search_query) | 
    Q(breed__icontains=search_query)
)
```

### 5.3 XSS Prevention

**Output Encoding in Frontend:**
```javascript
// React automatically escapes values
function PetProfile({ pet }) {
  return (
    <div>
      <h2>{pet.name}</h2> {/* Automatically escaped */}
      <p>{pet.breed}</p>
      
      {/* For HTML content, use DOMPurify */}
      <div dangerouslySetInnerHTML={{
        __html: DOMPurify.sanitize(pet.description)
      }} />
    </div>
  );
}
```

**Content Security Policy (CSP):**
```python
# Security headers middleware
def add_security_headers(response):
    response.headers['Content-Security-Policy'] = (
        "default-src 'self'; "
        "script-src 'self' https://js.stripe.com; "
        "style-src 'self' 'unsafe-inline'; "
        "img-src 'self' data: https:; "
        "font-src 'self' data:; "
        "connect-src 'self' https://api.stripe.com; "
        "frame-src https://js.stripe.com; "
        "object-src 'none'; "
        "base-uri 'self';"
    )
    response.headers['X-Content-Type-Options'] = 'nosniff'
    response.headers['X-Frame-Options'] = 'DENY'
    response.headers['X-XSS-Protection'] = '1; mode=block'
    response.headers['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    
    return response
```

---

## 6. API Security Architecture

### 6.1 API Gateway Pattern

```python
from functools import wraps
from flask import request, jsonify
import time

class APIGateway:
    """
    API Gateway with security middleware
    """
    
    def __init__(self):
        self.rate_limiter = RateLimiter()
        self.audit_logger = AuditLogger()
    
    def secure_endpoint(self, required_permission: str = None):
        """
        Decorator for securing API endpoints
        """
        def decorator(f):
            @wraps(f)
            def decorated_function(*args, **kwargs):
                # 1. Rate limiting
                if not self.rate_limiter.check_limit(request.remote_addr):
                    return jsonify({'error': 'Rate limit exceeded'}), 429
                
                # 2. JWT validation
                token = request.headers.get('Authorization', '').replace('Bearer ', '')
                if not token:
                    return jsonify({'error': 'No authorization token'}), 401
                
                try:
                    payload = verify_jwt(token)
                except InvalidTokenError:
                    return jsonify({'error': 'Invalid token'}), 401
                
                # 3. Permission check
                if required_permission:
                    if not has_permission(payload, required_permission):
                        # Log unauthorized access attempt
                        self.audit_logger.log_action(
                            user_id=payload.get('sub'),
                            clinic_id=payload.get('clinic_id'),
                            session_id=payload.get('session_id'),
                            ip_address=request.remote_addr,
                            user_agent=request.headers.get('User-Agent'),
                            action_type='ACCESS_DENIED',
                            resource_type=f.__name__,
                            resource_id=None,
                            success=False,
                            error_message=f'Missing permission: {required_permission}'
                        )
                        return jsonify({'error': 'Insufficient permissions'}), 403
                
                # 4. Add user context to request
                request.user_context = payload
                
                # 5. Execute endpoint
                start_time = time.time()
                try:
                    result = f(*args, **kwargs)
                    
                    # 6. Log successful access
                    self.audit_logger.log_action(
                        user_id=payload.get('sub'),
                        clinic_id=payload.get('clinic_id'),
                        session_id=payload.get('session_id'),
                        ip_address=request.remote_addr,
                        user_agent=request.headers.get('User-Agent'),
                        action_type='API_CALL',
                        resource_type=f.__name__,
                        resource_id=kwargs.get('id'),
                        success=True,
                        error_message=None
                    )
                    
                    return result
                
                except Exception as e:
                    # 7. Log errors
                    self.audit_logger.log_action(
                        user_id=payload.get('sub'),
                        clinic_id=payload.get('clinic_id'),
                        session_id=payload.get('session_id'),
                        ip_address=request.remote_addr,
                        user_agent=request.headers.get('User-Agent'),
                        action_type='ERROR',
                        resource_type=f.__name__,
                        resource_id=kwargs.get('id'),
                        success=False,
                        error_message=str(e)
                    )
                    raise
            
            return decorated_function
        return decorator

# Usage example
api_gateway = APIGateway()

@app.route('/api/v1/medical-records/<record_id>', methods=['GET'])
@api_gateway.secure_endpoint(required_permission='medical_records:read')
def get_medical_record(record_id):
    """Get medical record with full security checks"""
    # Validate UUID
    record_id = InputValidator.validate_uuid(record_id)
    
    # Additional authorization: ensure user can access this specific record
    user_clinic_id = request.user_context['clinic_id']
    
    record = MedicalRecord.query.filter_by(
        record_id=record_id
    ).first_or_404()
    
    # Check clinic ownership
    if record.pet.owner.clinic_id != user_clinic_id:
        abort(403, 'Record belongs to different clinic')
    
    # Decrypt sensitive fields
    decrypted_record = decrypt_medical_record(record)
    
    return jsonify(decrypted_record)
```

### 6.2 Rate Limiting Strategy

```python
import redis
from datetime import datetime, timedelta

class RateLimiter:
    """
    Redis-based rate limiter with multiple tiers
    """
    
    def __init__(self):
        self.redis = redis.Redis(host='localhost', port=6379, db=0)
    
    LIMITS = {
        'authenticated': {
            'requests_per_minute': 100,
            'requests_per_hour': 1000,
            'requests_per_day': 10000
        },
        'unauthenticated': {
            'requests_per_minute': 20,
            'requests_per_hour': 100,
            'requests_per_day': 500
        },
        'payment_endpoints': {
            'requests_per_minute': 10,
            'requests_per_hour': 50
        }
    }
    
    def check_limit(
        self, 
        identifier: str, 
        tier: str = 'authenticated',
        endpoint_type: str = 'general'
    ) -> bool:
        """
        Check if request is within rate limits
        
        Args:
            identifier: User ID or IP address
            tier: 'authenticated' or 'unauthenticated'
            endpoint_type: 'general' or 'payment_endpoints'
        
        Returns:
            True if within limits, False if exceeded
        """
        limits = self.LIMITS.get(endpoint_type, self.LIMITS[tier])
        
        # Check minute limit
        minute_key = f"rate_limit:{identifier}:minute:{datetime.now().strftime('%Y%m%d%H%M')}"
        minute_count = self.redis.incr(minute_key)
        
        if minute_count == 1:
            self.redis.expire(minute_key, 60)
        
        if minute_count > limits.get('requests_per_minute', float('inf')):
            return False
        
        # Check hour limit
        hour_key = f"rate_limit:{identifier}:hour:{datetime.now().strftime('%Y%m%d%H')}"
        hour_count = self.redis.incr(hour_key)
        
        if hour_count == 1:
            self.redis.expire(hour_key, 3600)
        
        if hour_count > limits.get('requests_per_hour', float('inf')):
            return False
        
        return True
```

---

## 7. Payment Security (PCI DSS Compliance)

### 7.1 Stripe Integration Architecture

```
┌─────────────┐
│   Client    │
│   Browser   │
└──────┬──────┘
       │
       │ 1. Load Stripe.js
       ▼
┌─────────────────────┐
│  Stripe Elements    │
│  (Client-Side)      │
│  - Card input form  │
│  - Hosted by Stripe │
└──────┬──────────────┘
       │
       │ 2. Tokenize card (never touches our server)
       ▼
┌─────────────────────┐
│  Stripe API         │
│  - Returns token    │
└──────┬──────────────┘
       │
       │ 3. Send token to our API
       ▼
┌─────────────────────┐
│  Our API Server     │
│  - Receives token   │
│  - Creates charge   │
│  - Never sees card  │
└──────┬──────────────┘
       │
       │ 4. Process payment
       ▼
┌─────────────────────┐
│  Stripe API         │
│  - Process payment  │
│  - Send webhook     │
└──────┬──────────────┘
       │
       │ 5. Webhook confirmation
       ▼
┌─────────────────────┐
│  Webhook Handler    │
│  - Verify signature │
│  - Update invoice   │
│  - Send receipt     │
└─────────────────────┘
```

### 7.2 Payment Processing Code

```python
import stripe
from flask import request, jsonify
import hmac
import hashlib

stripe.api_key = get_secret('stripe_secret_key')

class PaymentService:
    """
    PCI-compliant payment processing service
    """
    
    @staticmethod
    def create_payment_intent(invoice_id: str, amount: int) -> dict:
        """
        Create Stripe Payment Intent
        
        Args:
            invoice_id: Internal invoice ID
            amount: Amount in cents
        
        Returns:
            Payment intent with client_secret
        """
        try:
            intent = stripe.PaymentIntent.create(
                amount=amount,
                currency='usd',
                metadata={
                    'invoice_id': invoice_id,
                    'clinic_id': request.user_context['clinic_id']
                },
                # Automatically capture payment
                capture_method='automatic'
            )
            
            # Log payment intent creation (audit)
            audit_logger.log_action(
                user_id=request.user_context['sub'],
                clinic_id=request.user_context['clinic_id'],
                action_type='PAYMENT_INTENT_CREATED',
                resource_type='invoice',
                resource_id=invoice_id,
                new_values={'amount': amount, 'intent_id': intent.id}
            )
            
            return {
                'client_secret': intent.client_secret,
                'intent_id': intent.id
            }
        
        except stripe.error.StripeError as e:
            # Log error
            audit_logger.log_action(
                user_id=request.user_context['sub'],
                clinic_id=request.user_context['clinic_id'],
                action_type='PAYMENT_ERROR',
                resource_type='invoice',
                resource_id=invoice_id,
                success=False,
                error_message=str(e)
            )
            raise
    
    @staticmethod
    def handle_webhook(payload: bytes, signature: str):
        """
        Handle Stripe webhook with signature verification
        
        CRITICAL: Must verify webhook signature to prevent fraud
        """
        webhook_secret = get_secret('stripe_webhook_secret')
        
        try:
            # Verify webhook signature
            event = stripe.Webhook.construct_event(
                payload, signature, webhook_secret
            )
        except ValueError:
            # Invalid payload
            raise ValueError('Invalid webhook payload')
        except stripe.error.SignatureVerificationError:
            # Invalid signature
            raise ValueError('Invalid webhook signature')
        
        # Handle different event types
        if event['type'] == 'payment_intent.succeeded':
            payment_intent = event['data']['object']
            invoice_id = payment_intent['metadata']['invoice_id']
            
            # Update invoice status
            Invoice.query.filter_by(invoice_id=invoice_id).update({
                'status': 'paid',
                'stripe_payment_id': payment_intent['id'],
                'paid_at': datetime.utcnow()
            })
            
            # Log payment success
            audit_logger.log_action(
                user_id=None,  # Webhook, no user
                clinic_id=payment_intent['metadata']['clinic_id'],
                action_type='PAYMENT_SUCCEEDED',
                resource_type='invoice',
                resource_id=invoice_id,
                new_values={'stripe_payment_id': payment_intent['id']}
            )
            
            # Send receipt email
            send_payment_receipt(invoice_id)
        
        elif event['type'] == 'payment_intent.payment_failed':
            payment_intent = event['data']['object']
            invoice_id = payment_intent['metadata']['invoice_id']
            
            # Log payment failure
            audit_logger.log_action(
                user_id=None,
                clinic_id=payment_intent['metadata']['clinic_id'],
                action_type='PAYMENT_FAILED',
                resource_type='invoice',
                resource_id=invoice_id,
                success=False,
                error_message=payment_intent.get('last_payment_error', {}).get('message')
            )
        
        return True
```

### 7.3 Frontend Payment Integration

```javascript
// React component for PCI-compliant payment
import { loadStripe } from '@stripe/stripe-js';
import { Elements, CardElement, useStripe, useElements } from '@stripe/react-stripe-js';

const stripePromise = loadStripe(process.env.REACT_APP_STRIPE_PUBLISHABLE_KEY);

function PaymentForm({ invoiceId, amount }) {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState(null);
  const [processing, setProcessing] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setProcessing(true);

    // Step 1: Create payment intent on server
    const response = await fetch('/api/v1/payments/intent', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`
      },
      body: JSON.stringify({ invoice_id: invoiceId, amount })
    });

    const { client_secret } = await response.json();

    // Step 2: Confirm payment with Stripe (card data never touches our server)
    const { error, paymentIntent } = await stripe.confirmCardPayment(
      client_secret,
      {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name: customerName,
            email: customerEmail
          }
        }
      }
    );

    if (error) {
      setError(error.message);
      setProcessing(false);
    } else if (paymentIntent.status === 'succeeded') {
      // Payment successful - show confirmation
      setProcessing(false);
      window.location.href = `/invoices/${invoiceId}/success`;
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <CardElement
        options={{
          style: {
            base: {
              fontSize: '16px',
              color: '#424770',
              '::placeholder': { color: '#aab7c4' }
            },
            invalid: { color: '#9e2146' }
          }
        }}
      />
      {error && <div className="error">{error}</div>}
      <button type="submit" disabled={!stripe || processing}>
        {processing ? 'Processing...' : `Pay $${(amount / 100).toFixed(2)}`}
      </button>
    </form>
  );
}

// Wrap with Elements provider
function PaymentPage() {
  return (
    <Elements stripe={stripePromise}>
      <PaymentForm invoiceId="..." amount={5000} />
    </Elements>
  );
}
```

---

## 8. Incident Response & Monitoring

### 8.1 Security Monitoring Dashboard

**Metrics to Monitor:**
- Failed login attempts (threshold: 5 per user per hour)
- Unauthorized access attempts
- Abnormal data access patterns
- Unusual API usage
- Database query performance anomalies
- Encryption/decryption errors

**Alerting Rules:**
```yaml
# CloudWatch/Datadog alert configuration
alerts:
  - name: "Multiple Failed Logins"
    condition: "failed_login_count > 10 in 5 minutes"
    severity: "high"
    action: "notify_security_team + trigger_account_review"
  
  - name: "Unauthorized Data Access Attempt"
    condition: "authorization_denied AND resource_type = 'medical_record'"
    severity: "critical"
    action: "notify_security_team + create_incident"
  
  - name: "Unusual Data Export Volume"
    condition: "data_export_size > 100MB in 1 hour"
    severity: "medium"
    action: "notify_admin + flag_for_review"
  
  - name: "Encryption Service Errors"
    condition: "encryption_error_rate > 0.1%"
    severity: "critical"
    action: "page_on_call + halt_affected_services"
```

### 8.2 Incident Response Plan

**Security Incident Classification:**

**Level 1 - Critical**
- Data breach (PII/medical records exposed)
- Ransomware attack
- Complete system compromise
- Payment fraud

**Level 2 - High**
- Unauthorized data access
- DDoS attack
- Privilege escalation
- Authentication bypass

**Level 3 - Medium**
- Multiple failed login attempts
- Suspicious API usage
- Minor vulnerabilities discovered

**Response Procedures:**

```markdown
# Incident Response Playbook

## Level 1 - Critical Incident

### Immediate Actions (0-1 hour)
1. **Containment**
   - Isolate affected systems
   - Revoke compromised credentials
   - Enable enhanced logging
   
2. **Notification**
   - Alert security team
   - Notify executive team
   - Contact legal counsel
   
3. **Assessment**
   - Determine scope of breach
   - Identify affected data
   - Document timeline

### Short-term Actions (1-24 hours)
4. **Investigation**
   - Review audit logs
   - Analyze attack vectors
   - Preserve evidence
   
5. **Remediation**
   - Patch vulnerabilities
   - Reset all credentials
   - Restore from clean backups if needed

### Regulatory Actions (24-72 hours)
6. **Compliance**
   - Assess notification requirements (GDPR: 72 hours)
   - Prepare breach notification
   - Contact data protection authorities
   - Notify affected users

7. **Post-Incident**
   - Conduct root cause analysis
   - Update security controls
   - Implement additional monitoring
   - Document lessons learned
```

---

## 9. Compliance Requirements Summary

### 9.1 GDPR Compliance Checklist

- [ ] **Lawful Basis for Processing**
  - Documented consent mechanisms
  - Legitimate interest assessments
  
- [ ] **Data Subject Rights**
  - Right to access (data export API)
  - Right to rectification (profile editing)
  - Right to erasure (deletion with retention rules)
  - Right to portability (JSON/CSV export)
  - Right to object (opt-out mechanisms)
  
- [ ] **Privacy by Design**
  - Data minimization in collection
  - Purpose limitation
  - Storage limitation
  - Pseudonymization where possible
  
- [ ] **Data Protection Officer**
  - Designated DPO contact
  - Privacy policy published
  
- [ ] **Breach Notification**
  - 72-hour notification procedure
  - Incident response plan
  - User notification templates

### 9.2 PCI DSS Requirements (SAQ A)

- [ ] **Requirement 2**: Do not use vendor-supplied defaults
  - Changed all default passwords
  - Disabled unnecessary services
  
- [ ] **Requirement 8**: Identify and authenticate access
  - Unique user IDs
  - Strong authentication (MFA)
  - Password policies enforced
  
- [ ] **Requirement 9**: Restrict physical access
  - Server access controls
  - Physical security documentation
  
- [ ] **Requirement 12**: Maintain information security policy
  - Security policy documented
  - Annual review process
  - Incident response plan

**Critical**: No cardholder data touches application servers. All handled by Stripe.

---

## 10. Security Testing & Validation

### 10.1 Automated Security Testing

**SAST (Static Application Security Testing)**
```yaml
# GitHub Actions security scan
name: Security Scan
on: [push, pull_request]
jobs:
  security:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Run Bandit (Python)
        run: |
          pip install bandit
          bandit -r ./app -f json -o bandit-report.json
      
      - name: Run npm audit
        run: npm audit --audit-level=moderate
      
      - name: Run Snyk
        uses: snyk/actions/node@master
        env:
          SNYK_TOKEN: ${{ secrets.SNYK_TOKEN }}
      
      - name: OWASP Dependency Check
        run: |
          dependency-check --project "VetClinic" --scan ./
```

**DAST (Dynamic Application Security Testing)**
- Weekly OWASP ZAP scans
- Quarterly penetration testing
- Continuous vulnerability scanning

### 10.2 Security Validation Checklist

**Pre-Production**
- [ ] All secrets in secure vault (not in code)
- [ ] TLS 1.2+ enforced
- [ ] All inputs validated
- [ ] All outputs encoded
- [ ] RBAC enforced at API level
- [ ] Audit logging comprehensive
- [ ] Encryption verified (at rest and in transit)
- [ ] Rate limiting implemented
- [ ] Security headers configured
- [ ] OWASP Top 10 vulnerabilities addressed

**Production**
- [ ] Monitoring and alerting active
- [ ] Backup and recovery tested
- [ ] Incident response plan ready
- [ ] Compliance documentation complete
- [ ] Security training for team completed

---

## Conclusion

This security architecture provides defense-in-depth across all layers:

1. **Network**: Isolated VPCs, security groups, WAF
2. **Application**: Authentication, authorization, input validation
3. **Data**: Encryption at rest and in transit, key management
4. **Monitoring**: Comprehensive audit logging, real-time alerts
5. **Compliance**: GDPR, PCI DSS, veterinary regulations

**Key Principles Applied:**
- Least privilege access
- Defense in depth
- Fail securely
- Complete mediation
- Separation of duties
- Audit everything
- Assume breach (zero trust)