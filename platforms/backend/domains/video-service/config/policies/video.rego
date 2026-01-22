// Video Service Policy Definitions
// This file contains OPA (Open Policy Agent) policies for the Video Service

package video

// Default decision is deny
default allow = false

// Allow authenticated users to upload videos
allow {
    input.method == "POST"
    input.path == "/videos"
    input.authenticated == true
}

// Allow authenticated users to view their own videos
allow {
    input.method == "GET"
    input.path == "/videos/" + input.video_id
    input.authenticated == true
    input.owner_id == input.subject
}

// Allow authenticated users to update their own videos
allow {
    input.method == "PUT"
    input.path == "/videos/" + input.video_id
    input.authenticated == true
    input.owner_id == input.subject
}

// Allow authenticated users to delete their own videos
allow {
    input.method == "DELETE"
    input.path == "/videos/" + input.video_id
    input.authenticated == true
    input.owner_id == input.subject
}

// Allow admins to access any video
allow {
    input.authenticated == true
    input.roles[_] == "admin"
}

// Allow service accounts to access video data
allow {
    input.authenticated == true
    input.client_type == "service_account"
}

// Allow public access to published videos
allow {
    input.method == "GET"
    input.path == "/videos/" + input.video_id
    input.video_status == "published"
}