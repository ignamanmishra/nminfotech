# Centralized Integration Status Model
## NM Infotech Automation Cloud

### 1. Connection Status Lifecycle States

Integration connections and assets undergo a strictly typed lifecycle with 12 distinct states:

| Status Code | Description | UI Display | Available Operator Actions |
| :--- | :--- | :--- | :--- |
| `NOT_CONNECTED` | No credentials or OAuth record exists | Grey Badge ("Not Connected") | Connect Account |
| `CONNECTING` | OAuth popup or handshake is currently in progress | Indigo Badge with Spinner | Cancel |
| `CONNECTED` | Token acquired, assets discovered, initial sync pending | Blue Badge ("Connected") | Select Assets, Sync Now |
| `SYNCING` | Graph API or platform crawler is actively fetching data | Cyan Badge ("Syncing...") | View Progress |
| `ACTIVE` | Successfully verified, authorized assets active and synced | Emerald Badge ("Active • Verified") | Sync Now, Manage Assets, Disconnect |
| `TOKEN_EXPIRED` | Access token reached expiry date without auto-refresh | Amber Badge ("Token Expired") | Reconnect / Refresh Token |
| `REAUTH_REQUIRED` | Scopes missing or password changed on provider platform | Orange Badge ("Reauth Required") | Reauthorize Account |
| `PERMISSION_REVOKED` | User removed application from provider Business Manager | Rose Badge ("Permission Revoked") | Reauthorize Account |
| `PARTIALLY_CONNECTED`| Some assets active, others awaiting mapping or sync | Yellow Badge ("Partial") | Complete Mapping |
| `SYNC_FAILED` | Network failure or rate limit hit during synchronization | Red Badge ("Sync Error") | Retry Sync, View Logs |
| `DISCONNECTED` | Operator explicitly disconnected the integration | Grey Badge ("Disconnected") | Reconnect |
| `ERROR` | Critical API configuration error (e.g. invalid App ID) | Red Badge ("Config Error") | Edit Configuration |

---

### 2. Error Categorization & Handling

Errors are differentiated so transient issues do not trigger unnecessary token revocations:

- **Authentication Error (HTTP 401 / OAuthException 190):** Triggers `TOKEN_EXPIRED` or `REAUTH_REQUIRED`.
- **Permission Error (HTTP 403 / OAuthException 200):** Triggers `PERMISSION_REVOKED` with required scopes list.
- **Rate Limit Error (HTTP 429 / OAuthException 17 / 613):** Triggers exponential backoff without resetting status.
- **Network Timeout / Gateway Error:** Sets `SYNC_FAILED` while retaining `ACTIVE` credentials for retry.
