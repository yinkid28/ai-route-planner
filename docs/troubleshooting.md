# 🛠️ Troubleshooting & Known Issues

This document tracks technical hurdles encountered during development and their respective resolutions.

## 1. Network Connectivity (DNS Failures)
**Issue:** `[Errno 11002] getaddrinfo failed` when calling Google APIs on unstable networks.
**Root Cause:** Intermittent DNS resolution failures for IPv6 addresses in certain ISP environments (e.g., local Lagos ISPs).
**Solution:** Implemented a "Force IPv4" socket override in `backend/tools/google_maps_tool/handler.py`.
```python
# Custom socket override to prevent DNS hanging
def new_getaddrinfo(*args, **kwargs):
    responses = old_getaddrinfo(*args, **kwargs)
    return [r for r in responses if r[0] == socket.AF_INET]