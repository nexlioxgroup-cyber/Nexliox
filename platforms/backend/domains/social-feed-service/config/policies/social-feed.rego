// Social Feed Service Policy Definitions
// This file contains OPA (Open Policy Agent) policies for the Social Feed Service

package social_feed

// Default decision is deny
default allow = false

// Allow authenticated users to create posts
allow {
    input.method == "POST"
    input.path == "/posts"
    input.authenticated == true
}

// Allow authenticated users to view their own posts
allow {
    input.method == "GET"
    input.path == "/posts/" + input.post_id
    input.authenticated == true
    input.owner_id == input.subject
}

// Allow authenticated users to update their own posts
allow {
    input.method == "PUT"
    input.path == "/posts/" + input.post_id
    input.authenticated == true
    input.owner_id == input.subject
}

// Allow authenticated users to delete their own posts
allow {
    input.method == "DELETE"
    input.path == "/posts/" + input.post_id
    input.authenticated == true
    input.owner_id == input.subject
}

// Allow admins to access any post
allow {
    input.authenticated == true
    input.roles[_] == "admin"
}

// Allow service accounts to access post data
allow {
    input.authenticated == true
    input.client_type == "service_account"
}

// Allow public access to published posts
allow {
    input.method == "GET"
    input.path == "/posts/" + input.post_id
    input.post_status == "published"
}

// Allow authenticated users to like posts
allow {
    input.method == "POST"
    input.path == "/posts/" + input.post_id + "/like"
    input.authenticated == true
}

// Allow authenticated users to comment on posts
allow {
    input.method == "POST"
    input.path == "/posts/" + input.post_id + "/comment"
    input.authenticated == true
}