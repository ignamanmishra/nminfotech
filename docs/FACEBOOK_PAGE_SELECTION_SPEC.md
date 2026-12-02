# Facebook Page Selection Specification
## NM Infotech Automation Cloud

### 1. Distinction Between Discovered Assets and Selected Assets

When an operator authorizes Facebook OAuth, the Graph API endpoint `/v21.0/me/accounts` returns **all Pages** the user has administrative or task permissions on.

> **Prime Constraint:** The system must NEVER automatically add every discovered Page to the customer's active account dashboard. Only Pages explicitly selected by the operator are activated.

```
+-------------------------------------------------------+
|  Discovered Pages (All accounts returned by Meta)     |
|  - Page 1 (Selected -> Active Dashboard Asset)       |
|  - Page 2 (Unselected -> Inactive / Discovered only)  |
|  - Page 3 (Selected -> Active Dashboard Asset)       |
+-------------------------------------------------------+
```

---

### 2. Selection Modal Features

The `FacebookPageSelectorModal` provides:

1. **Connected Identity Banner:** Displays authenticated Facebook name, user ID, email, and verification status.
2. **Page Search & Filter:** Real-time search across Page names, Page IDs, and categories.
3. **Bulk Actions:** 1-click **Select All** and **Deselect All** buttons.
4. **Unit / Workspace Assignment:** Dropdown per Page assigning each selected Page to an operating workspace (e.g. SBH Women, SBH Eye, SBH Skin, Digikhoj).
5. **Linked Instagram Business Profile:** Automatically detects if a Page has an associated `instagram_business_account` and creates the paired Instagram asset.
6. **Permissions Checklist:** Operator selects granular permissions granted:
   - Read Published Posts & Reach Metrics
   - Manage & Reply to Patient Comments
   - AI Auto-Reply Bot for Common Queries
   - Read Linked Meta Ad Spend & Leads

---

### 3. Persistence & Data Scoping

On clicking **"Confirm & Activate Selected Pages"**:
1. Selected Pages are written to the client state and saved to the `oauth_connections` table.
2. Background sync is immediately dispatched to fetch recent posts and insights for the selected Pages.
3. Disconnecting an individual Page deletes only that asset without invalidating other selected Pages under the same OAuth identity.
