// Community & Live Service Policy Definitions
// This file contains OPA (Open Policy Agent) policies for the Community & Live Service

package community_live

// Default decision is deny
default allow = false

// Allow authenticated users to create communities
allow {
    input.method == "POST"
    input.path == "/communities"
    input.authenticated == true
}

// Allow authenticated users to view communities
allow {
    input.method == "GET"
    input.path == "/communities/" + input.community_id
    input.authenticated == true
}

// Allow community owners to update their communities
allow {
    input.method == "PATCH"
    input.path == "/communities/" + input.community_id
    input.authenticated == true
    input.owner_id == input.subject
}

// Allow community owners to delete their communities
allow {
    input.method == "DELETE"
    input.path == "/communities/" + input.community_id
    input.authenticated == true
    input.owner_id == input.subject
}

// Allow community members to join communities
allow {
    input.method == "POST"
    input.path == "/communities/" + input.community_id + "/join"
    input.authenticated == true
}

// Allow community members to leave communities
allow {
    input.method == "POST"
    input.path == "/communities/" + input.community_id + "/leave"
    input.authenticated == true
}

// Allow admins to access any community
allow {
    input.authenticated == true
    input.roles[_] == "admin"
}

// Allow service accounts to access community data
allow {
    input.authenticated == true
    input.client_type == "service_account"
}

// Allow community members to start live sessions
allow {
    input.method == "POST"
    input.path == "/communities/" + input.community_id + "/live/start"
    input.authenticated == true
    input.member == true
}

// Allow community members to send chat messages
allow {
    input.method == "POST"
    input.path == "/communities/" + input.community_id + "/live/chat"
    input.authenticated == true
    input.member == true
}