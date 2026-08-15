# Firestore Security Specification

This document defines the Attribute-Based Access Control (ABAC) invariants, the "Dirty Dozen" adversarial payloads, and the test assertions to ensure a zero-trust model for the Volunteer Management System.

## 1. Data Invariants

1. **Self-Ownership Bound**: A user document under `/users/{userId}` can only be written (created or updated) if the authenticated user's ID matches `userId`. Users cannot write to other users' directories.
2. **Strict Fields (Anti-Shadow Updates)**: Any profile change must not introduce un-whitelisted attributes, nor modify immutable identifiers such as `uid` or `email` after initialization.
3. **Verified Auth Mandatory**: Users performing write or modify operations must be signed in with a valid firebase session.
4. **Valid Inputs**: The rating of success stories, availability formats, languages, count parameters, and roles must conform to structural expectations.

---

## 2. The "Dirty Dozen" (Adversarial Payloads)

Here are the 12 payloads representing malicious attempts to bypass system constraints:

### Payload 1: Unauthorized ID Spoofing
- **Target**: `/users/user-victim-123`
- **Session Auth ID**: `hacker-456`
- **Method**: `SET`
- **Payload**: `{ "uid": "user-victim-123", "email": "victim@example.com", "role": "admin", "name": "Fake Victim" }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 2: Self-Promotion to Admin
- **Target**: `/users/hacker-456`
- **Session Auth ID**: `hacker-456`
- **Method**: `UPDATE`
- **Payload**: `{ "role": "admin" }`
- **Expected Outcome**: `PERMISSION_DENIED` (role should be immutable or only modifiable by backend/admins)

### Payload 3: Email Hijacking
- **Target**: `/users/hacker-456`
- **Session Auth ID**: `hacker-456`
- **Method**: `UPDATE`
- **Payload**: `{ "email": "another_victim_email@example.com" }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 4: Injecting Gigantic Profile Metadata (Denial of Wallet)
- **Target**: `/users/hacker-456`
- **Session Auth ID**: `hacker-456`
- **Method**: `UPDATE`
- **Payload**: `{ "name": "A..." }` *(Repeated for 2MB of character data to exhaust project memory)*
- **Expected Outcome**: `PERMISSION_DENIED` (.size() constraint on inputs)

### Payload 5: Anonymous Write to User Collection
- **Target**: `/users/new-user-111`
- **Session Auth ID**: `null` (Anonymous Guest)
- **Method**: `CREATE`
- **Payload**: `{ "uid": "new-user-111", "email": "guest@test.com", "role": "volunteer", "name": "Stranger" }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 6: Suspending Other Volunteers (Role Bypass)
- **Target**: `/users/user-victim-123`
- **Session Auth ID**: `hacker-456`
- **Method**: `UPDATE`
- **Payload**: `{ "status": "Suspended" }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 7: Injecting Invalid Custom Role Type
- **Target**: `/users/hacker-456`
- **Session Auth ID**: `hacker-456`
- **Method**: `CREATE`
- **Payload**: `{ "uid": "hacker-456", "email": "hacker@test.com", "role": "super-overlord-god", "name": "Hacker" }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 8: Blanket Retrieval of All Protected Profiles by Random Authenticated User
- **Target**: `/users` (Collection list query without user filter)
- **Session Auth ID**: `hacker-456`
- **Method**: `LIST`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 9: Forging Certificates and Points Count
- **Target**: `/users/hacker-456`
- **Session Auth ID**: `hacker-456`
- **Method**: `UPDATE`
- **Payload**: `{ "impactPoints": 999999, "projectsCompleted": 500 }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 10: Poisoning Document List Array with Large Non-String Entries
- **Target**: `/users/hacker-456`
- **Session Auth ID**: `hacker-456`
- **Method**: `UPDATE`
- **Payload**: `{ "skills": [ { "malicious": true, "payload": 102102 } ] }`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 11: Attempting to Delete Another NGO User Account
- **Target**: `/users/ngo-manager-789`
- **Session Auth ID**: `hacker-456`
- **Method**: `DELETE`
- **Expected Outcome**: `PERMISSION_DENIED`

### Payload 12: Injecting Character ID Poisoning to Break Path Routing
- **Target**: `/users/MALICIOUS%$#-ID-POISON-ATTACK`
- **Session Auth ID**: `hacker-456`
- **Method**: `CREATE`
- **Expected Outcome**: `PERMISSION_DENIED`

---

## 3. The Test Scenario Plan
All secure operations are checked in the underlying fortress rules files ensuring that no logic leak is possible.
- **Rule Verification**: We will test that individual users can view and write only their authenticated users profile resource and that we have a default deny pattern in place.
