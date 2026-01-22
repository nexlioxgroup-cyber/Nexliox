// Chat & Calls Service Policy Definitions
// This file contains OPA (Open Policy Agent) policies for the Chat & Calls Service

package chat_calls

// Default decision is deny
default allow = false

// Allow authenticated users to send messages
allow {
    input.method == "POST"
    input.path == "/messages"
    input.authenticated == true
}

// Allow authenticated users to view their conversations
allow {
    input.method == "GET"
    input.path == "/conversations"
    input.authenticated == true
}

// Allow authenticated users to view a specific conversation
allow {
    input.method == "GET"
    input.path == "/conversations/" + input.conversation_id
    input.authenticated == true
    input.participant == true
}

// Allow authenticated users to start a call
allow {
    input.method == "POST"
    input.path == "/calls"
    input.authenticated == true
}

// Allow authenticated users to join a call
allow {
    input.method == "POST"
    input.path == "/calls/" + input.call_id + "/join"
    input.authenticated == true
    input.participant == true
}

// Allow admins to access any conversation
allow {
    input.authenticated == true
    input.roles[_] == "admin"
}

// Allow service accounts to access conversation data
allow {
    input.authenticated == true
    input.client_type == "service_account"
}