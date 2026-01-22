package user_settings_privacy

# RBAC policy for User Settings & Privacy Service

# Default deny
default allow = false

# Allow health checks for everyone
allow {
    input.method = "GET"
    input.path = "/health"
}

# Allow authenticated users to read their own settings
allow {
    input.method = "GET"
    input.path = "/settings"
    input.user != null
}

# Allow authenticated users to update their own settings
allow {
    input.method = "PUT"
    input.path = "/settings"
    input.user != null
}

# Allow authenticated users to request DSR operations
allow {
    input.method = "POST"
    input.path = "/settings/dsr/export"
    input.user != null
}

allow {
    input.method = "POST"
    input.path = "/settings/dsr/delete"
    input.user != null
}

allow {
    input.method = "POST"
    input.path = "/settings/dsr/correct"
    input.user != null
}

# Allow authenticated users to manage OAuth connections
allow {
    input.method = "POST"
    input.path = "/settings/oauth/link"
    input.user != null
}

allow {
    input.method = "POST"
    input.path = "/settings/oauth/unlink"
    input.user != null
}

# Admin users can access all endpoints
allow {
    input.user.role = "admin"
}