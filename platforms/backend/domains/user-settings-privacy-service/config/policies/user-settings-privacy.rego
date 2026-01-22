// User Settings & Privacy Service Policy Definitions
// This file contains OPA (Open Policy Agent) policies for the User Settings & Privacy Service

package user_settings_privacy

// Default decision is deny
default allow = false

// Allow authenticated users to update their own settings
allow {
    input.method == "PUT"
    input.path == "/settings/" + input.user_id
    input.authenticated == true
    input.user_id == input.subject
}

// Allow authenticated users to view their own settings
allow {
    input.method == "GET"
    input.path == "/settings/" + input.user_id
    input.authenticated == true
    input.user_id == input.subject
}

// Allow admins to access any user settings
allow {
    input.authenticated == true
    input.roles[_] == "admin"
}

// Allow service accounts to access settings data
allow {
    input.authenticated == true
    input.client_type == "service_account"
}

// Allow authenticated users to submit DSR requests
allow {
    input.method == "POST"
    input.path == "/dsr"
    input.authenticated == true
}

// Allow authenticated users to check DSR request status
allow {
    input.method == "GET"
    input.path == "/dsr/" + input.request_id
    input.authenticated == true
    input.request_owner == input.subject
}