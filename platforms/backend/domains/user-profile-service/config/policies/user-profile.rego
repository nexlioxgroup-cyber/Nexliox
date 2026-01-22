// User Profile Service Policy Definitions
// This file contains OPA (Open Policy Agent) policies for the User Profile Service

package user_profile

// Default decision is deny
default allow = false

// Allow authenticated users to create their own profile
allow {
    input.method == "POST"
    input.path == "/profiles"
    input.authenticated == true
}

// Allow authenticated users to view their own profile
allow {
    input.method == "GET"
    input.path == "/profiles/" + input.user_id
    input.authenticated == true
    input.user_id == input.subject
}

// Allow authenticated users to update their own profile
allow {
    input.method == "PUT"
    input.path == "/profiles/" + input.user_id
    input.authenticated == true
    input.user_id == input.subject
}

// Allow admins to access any profile
allow {
    input.authenticated == true
    input.roles[_] == "admin"
}

// Allow service accounts to access profile data
allow {
    input.authenticated == true
    input.client_type == "service_account"
}

// Allow users to view public profiles
allow {
    input.method == "GET"
    input.path == "/profiles/" + input.user_id
    input.profile_visibility == "public"
}