// Auth Service Policy Definitions
// This file contains OPA (Open Policy Agent) policies for the Auth Service

package auth

// Default decision is deny
default allow = false

// Allow authenticated users to access their own data
allow {
    input.method == "GET"
    input.path == "/users/" + input.user_id
    input.authenticated == true
    input.user_id == input.subject
}

// Allow authenticated users to update their own profile
allow {
    input.method == "PUT"
    input.path == "/users/" + input.user_id
    input.authenticated == true
    input.user_id == input.subject
}

// Allow admins to access any user data
allow {
    input.authenticated == true
    input.roles[_] == "admin"
}

// Allow service accounts to access user data
allow {
    input.authenticated == true
    input.client_type == "service_account"
}

// Allow registration without authentication
allow {
    input.method == "POST"
    input.path == "/auth/register"
}

// Allow login without authentication
allow {
    input.method == "POST"
    input.path == "/auth/login"
}

// Allow password reset requests without authentication
allow {
    input.method == "POST"
    input.path == "/auth/password-reset"
}

// Allow token refresh without authentication
allow {
    input.method == "POST"
    input.path == "/auth/refresh"
}