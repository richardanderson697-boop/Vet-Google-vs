# Master Prompt: A Full Service Veterinary Clinic Platform

## Executive Summary
This document outlines the technical and functional specifications for a full-service veterinary clinic platform. The application will serve as a comprehensive management system for veterinary practices, enabling them to schedule appointments, manage patient records, and securely communicate with pet owners. The platform is designed for two primary user groups: veterinary professionals (veterinarians, technicians, administrative staff) and their customers (pet owners). The core functionality revolves around a secure portal for managing sensitive pet health information and client data.

Given the nature of the data being handled—including Personally Identifiable Information (PII) for both clinic staff and pet owners, as well as sensitive veterinary medical records—security and regulatory compliance are paramount. The platform must be architected from the ground up to comply with stringent data protection regulations, including the General Data Protection Regulation (GDPR) for users in the European Union and the California Consumer Privacy Act (CCPA/CPRA). While animal health records are not explicitly covered by HIPAA in the United States, the platform will adopt HIPAA's security and privacy principles as a best practice to ensure robust data protection and build user trust. Furthermore, if the platform processes payments, it must adhere strictly to the Payment Card Industry Data Security Standard (PCI DSS).

The architecture will emphasize role-based access control (RBAC), end-to-end encryption, comprehensive audit logging, and data minimization. This specification serves as a blueprint for developing a secure, reliable, and compliance-ready platform that meets the critical needs of modern veterinary practices and their clients.

## 1. Target Users and Needs

### 1.1. Veterinarian / Clinic Staff
*   **Persona:** Dr. Anya Sharma, a veterinarian and owner of a small-to-medium-sized clinic. She manages a team of technicians and administrative staff.
*   **Needs:**
    *   **Efficiency:** A centralized system to view daily schedules, access patient histories, and write clinical notes without switching between multiple applications.
    *   **Accuracy:** A system that ensures patient records are complete, accurate, and easily accessible during appointments.
    *   **Compliance:** A platform that helps her clinic meet its legal and ethical obligations for record-keeping as mandated by local veterinary medical boards, including specific data retention periods.
    *   **Security:** Confidence that all client PII and patient medical records are stored securely, protected from unauthorized access, and backed up reliably.
    *   **Communication:** A secure and auditable method to share diagnostic results, treatment plans, and invoices with pet owners.

### 1.2. Customer / Pet Owner
*   **Persona:** David Chen, a pet owner with two dogs. He is tech-savvy and expects modern, convenient digital services.
*   **Needs:**
    *   **Convenience:** The ability to book, reschedule, or cancel appointments online at any time.
    *   **Access to Information:** A single, secure place to view his pets' medical histories, upcoming appointments, and treatment plans provided by the veterinarian.
    *   **Privacy:** Assurance that his personal information (name, address, contact details, payment information) and his pets' sensitive health data are kept private and secure. He expects clear consent mechanisms for data processing and communication, in line with GDPR and CCPA principles.
    *   **Clarity:** Clear communication, reminders for appointments, and easy access to invoices and payment options.

## 2. Core Features and Functionality

### 2.1. User and Clinic Management
*   **Description:** Multi-tiered user account system for Clinic Administrators, Veterinarians, Technicians, and Pet Owners. Clinic administrators can manage staff accounts, roles, and clinic-wide settings.
*   **Security Implications:**
    *   **Authentication:** Requires strong password policies, multi-factor authentication (MFA), and secure password hashing (e.g., Argon2, bcrypt).
    *   **Authorization:** Strict Role-Based Access Control (RBAC) must be implemented. A technician should not be able to modify billing information, and a pet owner must only see data related to their own pets.
    *   **Data Protection:** All user PII (names, emails, phone numbers) must be encrypted at rest.
*   **Compliance Requirements:**
    *   **GDPR/CCPA:** The system must capture explicit consent for data processing during user registration. It must provide users with the ability to access, rectify, and request deletion of their personal data.

### 2.2. Appointment Scheduling
*   **Description:** An interactive calendar for clinic staff to manage appointments. Pet owners can view availability and request appointments through the client portal. The system will handle confirmations, reminders (via email/SMS), and cancellations.
*   **Security Implications:**
    *   **Authorization:** Pet owners can only see public availability and their own appointments. Staff access is governed by RBAC.
    *   **Data Protection:** Appointment details linking a pet owner to a specific health reason should be treated as sensitive data.
*   **Compliance Requirements:**
    *   **GDPR:** Users must provide explicit consent to receive appointment reminders via specific channels (email, SMS). Opt-out mechanisms must be readily available.

### 2.3. Pet Electronic Health Records (EHR)
*   **Description:** A comprehensive record-keeping system for each pet. This includes pet profile (breed, age, weight), medical history, vaccination records, clinical notes, diagnosis, and treatment plans. Veterinarians and authorized staff can create, update, and view these records. Pet owners have read-only access to specific, shared portions of the record.
*   **Security Implications:**
    *   **Authorization:** Granular access controls are critical. Only authorized veterinary professionals can create or modify clinical notes. Pet owners can only view records explicitly shared with them.
    *   **Data Protection:** All EHR data must be encrypted at rest and in transit. This is the most sensitive data in the system.
    *   **Audit Trail:** A detailed, immutable audit log must record every access, creation, modification, or deletion of an EHR entry, logging the user, timestamp, and IP address.
*   **Compliance Requirements:**
    *   **Veterinary Practice Acts:** The system must be designed to comply with state/national veterinary record-keeping laws, including required data fields and minimum retention periods.
    *   **GDPR/CCPA (as best practice):** Treating pet health data with the same level of care as human PHI is essential. The principles of data minimization and purpose limitation apply.

### 2.4. Secure Client Communication & Document Sharing
*   **Description:** A secure messaging portal for communication between the clinic and pet owners. This allows for sharing diagnosis summaries, treatment plans, lab results, and educational materials.
*   **Security Implications:**
    *   **Data Protection:** All messages and attached documents must be encrypted end-to-end or, at a minimum, encrypted at rest and in transit.
    *   **Authorization:** Ensures messages are only accessible by the intended clinic staff and the specific pet owner.
*   **Compliance Requirements:**
    *   **Consent:** Sharing documents containing PII or medical details requires a clear, auditable trace of consent from the pet owner.

### 2.5. Billing and Payments
*   **Description:** Functionality to generate invoices for services rendered, track payment status, and allow pet owners to pay online via credit/debit card.
*   **Security Implications:**
    *   **PCI DSS Compliance:** The platform must not store, process, or transmit raw credit card data. All payment processing must be delegated to a certified Level 1 PCI DSS compliant third-party payment gateway (e.g., Stripe, Braintree). Integration should use tokenization.
    *   **Data Protection:** Invoices contain PII and service details, and must be protected accordingly.
*   **Compliance Requirements:**
    *   **PCI DSS:** Strict adherence is mandatory. This includes using secure integration methods (e.g., Stripe Elements/Checkout) to ensure sensitive cardholder data never touches the application servers.

## 3. Monetization Strategy
*   **Business Model:** A Software-as-a-Service (SaaS) model. Veterinary clinics will subscribe to the platform on a monthly or annual basis. Tiers may be offered based on the number of staff users or advanced features.
*   **Revenue Streams:**
    1.  **Subscription Fees:** The primary revenue stream from clinics.
    2.  **Payment Processing Fees:** A small percentage fee (e.g., 1%) may be added on top of the payment gateway's fee for each transaction processed through the platform.
*   **Payment Security & Compliance:**
    *   **PCI DSS:** As outlined above, the system will integrate with a PCI-compliant payment processor like Stripe. The application's PCI scope will be minimized by using client-side tokenization, ensuring that cardholder data is sent directly from the user's browser to the payment gateway. The platform will only store the resulting non-sensitive token. An annual Self-Assessment Questionnaire (SAQ A) will be required.

## 4. Data Architecture and Storage Requirements
*   **Data Models:**
    *   `Clinic`: (ClinicID, Name, Address, ContactInfo)
    *   `User`: (UserID, ClinicID, Role, Name, Email (encrypted), HashedPassword, MFA_Secret)
    *   `PetOwner` (extends `User`): (OwnerID, Address (encrypted), Phone (encrypted))
    *   `Pet`: (PetID, OwnerID, Name, Breed, DOB, MicrochipID (encrypted))
    *   `Appointment`: (AppointmentID, PetID, VetID, DateTime, Status, Reason)
    *   `MedicalRecord`: (RecordID, PetID, VetID, Timestamp, Notes (encrypted), Diagnosis (encrypted), TreatmentPlan (encrypted))
    *   `Invoice`: (InvoiceID, OwnerID, Amount, Status, LineItems)
*   **Sensitive Data Types:**
    *   **PII:** User names, email addresses, phone numbers, physical addresses.
    *   **Sensitive Medical Data:** All fields within `MedicalRecord`, pet `MicrochipID`.
    *   **Authentication Data:** Hashed passwords, MFA secrets.
    *   **Action:** All sensitive data types listed above **must be encrypted at rest** using AES-256 or a stronger algorithm.
*   **Data Retention and Deletion:**
    *   **Policy:** Data will be retained in accordance with veterinary practice regulations (typically 5-7 years after the last patient visit). User PII will be retained as long as the account is active.
    *   **Deletion:** The system must support both soft and hard deletion. Upon a valid request under GDPR/CCPA, user PII must be anonymized or permanently deleted after the legally required retention period for associated medical records has passed. The deletion process must be logged.
*   **Backup and Disaster Recovery:**
    *   **Backup:** Automated daily backups of the database. Backups must be encrypted and stored in a separate, secure geographic location.
    *   **Recovery:** A documented disaster recovery plan must be in place with a defined Recovery Time Objective (RTO) and Recovery Point Objective (RPO) of <24 hours. Regular recovery tests must be performed.

## 5. UI/UX Requirements
*   **General Design:** Clean, intuitive, and responsive interface that works seamlessly on both desktop (for clinic staff) and mobile devices (for pet owners).
*   **Role-Based Views:** The UI must dynamically adapt based on the logged-in user's role (e.g., a pet owner sees a simple dashboard, while a vet sees a detailed clinical workflow).
*   **Security-Friendly UX:**
    *   **Authentication Flow:** Clear login page with prominent links for password reset. MFA setup should be guided and user-friendly.
    *   **Consent Mechanisms:** Use explicit, unticked checkboxes for consent to terms of service, privacy policy, and communication preferences during registration. Consent language must be clear and unambiguous.
    *   **Data Access:** A dedicated "Privacy Center" for pet owners to view their data, understand how it's used, and submit data access or deletion requests.
*   **Accessibility:**
    *   **Compliance:** The application should strive for compliance with Web Content Accessibility Guidelines (WCAG) 2.1 Level AA to ensure it is usable by people with disabilities.

## 6. Technical Specifications
*   **Tech Stack:**
    *   **Backend:** Python (Django/Flask) or Node.js (Express) with a focus on mature security libraries.
    *   **Frontend:** React, Vue.js, or Angular.
    *   **Database:** PostgreSQL with transparent data encryption enabled.
    *   **Infrastructure:** Cloud provider (AWS, GCP, Azure) that offers compliance certifications (e.g., ISO 27001, SOC 2).
*   **Authentication and Authorization:**
    *   **Mechanism:** Implement OAuth 2.0 or OpenID Connect for authentication. Use JSON Web Tokens (JWTs) for session management.
    *   **MFA:** Mandatory for all clinic staff accounts. Strongly recommended for pet owner accounts. Use TOTP (e.g., Google Authenticator).
*   **Encryption:**
    *   **In Transit:** TLS 1.2 or higher is mandatory for all network communication (API, website).
    *   **At Rest:** AES-256 encryption for the database, all backups, and any file storage (e.g., uploaded documents). Use a managed key service like AWS KMS.
*   **API Security:**
    *   RESTful API design.
    *   All endpoints must require authentication and authorization, except for public-facing ones like login/registration.
    *   Implement input validation, output encoding, rate limiting, and protection against common vulnerabilities (OWASP Top 10).
    *   Use strict Cross-Origin Resource Sharing (CORS) policies.
*   **Monitoring and Logging:**
    *   Implement a centralized, tamper-resistant logging system.
    *   Log all security-sensitive events: logins (successful and failed), password changes, permission changes, and all CRUD operations on sensitive data (especially `MedicalRecord`).

## 7. Security Integration
This specification is designed with a security-first mindset. All technical decisions must align with the following core security and compliance principles:
*   **Data Protection:** The principle of least privilege will be enforced by the RBAC system. All sensitive data will be encrypted at rest and in transit.
*   **Compliance Checklist:** Development must continuously reference requirements from GDPR (consent, data subject rights), CCPA, and PCI DSS. The system must be built to facilitate compliance with veterinary record-keeping laws.
*   **Authentication and Authorization:** The selected authentication mechanism (OAuth 2.0) and mandatory MFA are non-negotiable. RBAC logic must be enforced at the API level, not just in the UI.
*   **Security Best Practices:** Adherence to OWASP Top 10, regular security scanning (SAST/DAST), and a dependency vulnerability management program are required throughout the development lifecycle.

## 8. Actionable Next Steps for Developer
1.  **Setup Secure Infrastructure:** Provision cloud infrastructure (e.g., AWS VPC, security groups). Configure the PostgreSQL database with encryption at rest enabled. Set up a secure key management system (e.g., AWS KMS).
2.  **Initialize Project & CI/CD:** Set up the codebase repository with a secure CI/CD pipeline. Integrate static application security testing (SAST) tools into the pipeline.
3.  **Implement Authentication/Authorization:** Build the core user models (`User`, `Clinic`). Implement the authentication service using OAuth 2.0 and JWTs. Implement mandatory MFA for staff roles.
4.  **Define and Build Core Data Models:** Create the database schema for `Pet`, `PetOwner`, and `MedicalRecord`, ensuring all sensitive fields are configured for application-level or transparent database encryption.
5.  **Develop API for User and Pet Management:** Create the secure API endpoints for creating and managing users and pet profiles. Rigorously implement RBAC checks for every endpoint.
6.  **Build the EHR Module:** Develop the functionality for creating and viewing medical records. Implement the immutable audit logging system for all actions related to EHR data.
7.  **Implement Appointment Scheduling:** Develop the calendar and appointment booking logic, ensuring access controls prevent data leakage between users.
8.  **Integrate PCI-Compliant Payment Gateway:** Integrate with Stripe (or similar) using their client-side tokenization libraries (e.g., Stripe Elements) to ensure no cardholder data ever touches the application server.
9.  **Develop Frontend Components:** Build the UI, ensuring role-based views and security-friendly patterns (consent forms, privacy center) are implemented from the start.
10. **Configure Comprehensive Logging and Monitoring:** Set up a centralized logging service (e.g., ELK Stack, Datadog) to aggregate application and system logs. Configure alerts for security-sensitive events.