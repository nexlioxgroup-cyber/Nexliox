// Base URLs
export const BASE_URLS = {
  AUTH: '/auth',
  USERS: '/users',
  CONTENT: '/content',
  SOCIAL: '/social',
  NOTIFICATIONS: '/notifications',
  SEARCH: '/search',
  PAYMENTS: '/payments',
  ECOMMERCE: '/ecommerce',
  EVENTS: '/events',
  CHAT: '/chat',
  VIDEO: '/video',
  COMMUNITY: '/community',
  JOBS: '/jobs',
  KNOWLEDGE: '/knowledge',
};

// Authentication endpoints
export const AUTH_ENDPOINTS = {
  LOGIN: `${BASE_URLS.AUTH}/login`,
  REGISTER: `${BASE_URLS.AUTH}/register`,
  LOGOUT: `${BASE_URLS.AUTH}/logout`,
  REFRESH: `${BASE_URLS.AUTH}/refresh`,
  VERIFY_EMAIL: `${BASE_URLS.AUTH}/verify-email`,
  FORGOT_PASSWORD: `${BASE_URLS.AUTH}/forgot-password`,
  RESET_PASSWORD: `${BASE_URLS.AUTH}/reset-password`,
  CHANGE_PASSWORD: `${BASE_URLS.AUTH}/change-password`,
  GET_PROFILE: `${BASE_URLS.AUTH}/profile`,
  UPDATE_PROFILE: `${BASE_URLS.AUTH}/profile`,
};

// User endpoints
export const USER_ENDPOINTS = {
  PROFILE: `${BASE_URLS.USERS}/profile`,
  SETTINGS: `${BASE_URLS.USERS}/settings`,
  PRIVACY: `${BASE_URLS.USERS}/privacy`,
  FRIENDS: `${BASE_URLS.USERS}/friends`,
  FOLLOWERS: `${BASE_URLS.USERS}/followers`,
  FOLLOWING: `${BASE_URLS.USERS}/following`,
  BLOCKED: `${BASE_URLS.USERS}/blocked`,
  REPORT_USER: `${BASE_URLS.USERS}/report`,
  UPLOAD_AVATAR: `${BASE_URLS.USERS}/avatar/upload`,
  DELETE_ACCOUNT: `${BASE_URLS.USERS}/delete-account`,
};

// Content endpoints
export const CONTENT_ENDPOINTS = {
  CREATE: `${BASE_URLS.CONTENT}/create`,
  GET: `${BASE_URLS.CONTENT}/`,
  UPDATE: `${BASE_URLS.CONTENT}/`,
  DELETE: `${BASE_URLS.CONTENT}/`,
  LIKE: `${BASE_URLS.CONTENT}/like`,
  COMMENT: `${BASE_URLS.CONTENT}/comment`,
  SHARE: `${BASE_URLS.CONTENT}/share`,
  REPOST: `${BASE_URLS.CONTENT}/repost`,
  SAVE: `${BASE_URLS.CONTENT}/save`,
  UPLOAD_MEDIA: `${BASE_URLS.CONTENT}/media/upload`,
  FEED: `${BASE_URLS.CONTENT}/feed`,
  TRENDING: `${BASE_URLS.CONTENT}/trending`,
};

// Social endpoints
export const SOCIAL_ENDPOINTS = {
  FEED: `${BASE_URLS.SOCIAL}/feed`,
  TIMELINE: `${BASE_URLS.SOCIAL}/timeline`,
  FOLLOW_USER: `${BASE_URLS.SOCIAL}/follow`,
  UNFOLLOW_USER: `${BASE_URLS.SOCIAL}/unfollow`,
  BLOCK_USER: `${BASE_URLS.SOCIAL}/block`,
  UNBLOCK_USER: `${BASE_URLS.SOCIAL}/unblock`,
  REPORT_USER: `${BASE_URLS.SOCIAL}/report`,
  STORIES: `${BASE_URLS.SOCIAL}/stories`,
  LIVE_STREAMS: `${BASE_URLS.SOCIAL}/live`,
  GROUPS: `${BASE_URLS.SOCIAL}/groups`,
  CREATE_POST: `${BASE_URLS.SOCIAL}/posts`,
  GET_POST: `${BASE_URLS.SOCIAL}/posts/`,
  UPDATE_POST: `${BASE_URLS.SOCIAL}/posts/`,
  DELETE_POST: `${BASE_URLS.SOCIAL}/posts/`,
};

// Notification endpoints
export const NOTIFICATION_ENDPOINTS = {
  LIST: `${BASE_URLS.NOTIFICATIONS}/list`,
  MARK_AS_READ: `${BASE_URLS.NOTIFICATIONS}/read`,
  MARK_ALL_AS_READ: `${BASE_URLS.NOTIFICATIONS}/read-all`,
  DELETE: `${BASE_URLS.NOTIFICATIONS}/`,
  SETTINGS: `${BASE_URLS.NOTIFICATIONS}/settings`,
  COUNT_UNREAD: `${BASE_URLS.NOTIFICATIONS}/count-unread`,
};

// Search endpoints
export const SEARCH_ENDPOINTS = {
  QUERY: `${BASE_URLS.SEARCH}/query`,
  USERS: `${BASE_URLS.SEARCH}/users`,
  CONTENT: `${BASE_URLS.SEARCH}/content`,
  TAGS: `${BASE_URLS.SEARCH}/tags`,
  ADVANCED: `${BASE_URLS.SEARCH}/advanced`,
  RECENT_QUERIES: `${BASE_URLS.SEARCH}/recent`,
  SUGGESTIONS: `${BASE_URLS.SEARCH}/suggestions`,
};

// Payment endpoints
export const PAYMENT_ENDPOINTS = {
  CREATE: `${BASE_URLS.PAYMENTS}/create`,
  METHODS: `${BASE_URLS.PAYMENTS}/methods`,
  ADD_METHOD: `${BASE_URLS.PAYMENTS}/methods/add`,
  REMOVE_METHOD: `${BASE_URLS.PAYMENTS}/methods/remove`,
  HISTORY: `${BASE_URLS.PAYMENTS}/history`,
  BALANCE: `${BASE_URLS.PAYMENTS}/balance`,
  SUBSCRIPTIONS: `${BASE_URLS.PAYMENTS}/subscriptions`,
  UPGRADE_PLAN: `${BASE_URLS.PAYMENTS}/upgrade-plan`,
};

// E-commerce endpoints
export const ECOMMERCE_ENDPOINTS = {
  PRODUCTS: `${BASE_URLS.ECOMMERCE}/products`,
  PRODUCT: `${BASE_URLS.ECOMMERCE}/product/`,
  ADD_TO_CART: `${BASE_URLS.ECOMMERCE}/cart/add`,
  REMOVE_FROM_CART: `${BASE_URLS.ECOMMERCE}/cart/remove`,
  CART: `${BASE_URLS.ECOMMERCE}/cart`,
  CREATE_ORDER: `${BASE_URLS.ECOMMERCE}/order/create`,
  ORDER_HISTORY: `${BASE_URLS.ECOMMERCE}/orders`,
  WISHLIST: `${BASE_URLS.ECOMMERCE}/wishlist`,
  ADD_TO_WISHLIST: `${BASE_URLS.ECOMMERCE}/wishlist/add`,
  REMOVE_FROM_WISHLIST: `${BASE_URLS.ECOMMERCE}/wishlist/remove`,
  CHECKOUT: `${BASE_URLS.ECOMMERCE}/checkout`,
  COUPONS: `${BASE_URLS.ECOMMERCE}/coupons`,
  SHIPPING: `${BASE_URLS.ECOMMERCE}/shipping`,
};

// Events endpoints
export const EVENTS_ENDPOINTS = {
  LIST: `${BASE_URLS.EVENTS}/list`,
  CREATE: `${BASE_URLS.EVENTS}/create`,
  GET_EVENT: `${BASE_URLS.EVENTS}/`,
  UPDATE_EVENT: `${BASE_URLS.EVENTS}/`,
  DELETE_EVENT: `${BASE_URLS.EVENTS}/`,
  RSVP: `${BASE_URLS.EVENTS}/rsvp`,
  ATTENDEES: `${BASE_URLS.EVENTS}/attendees`,
  MY_EVENTS: `${BASE_URLS.EVENTS}/my-events`,
};

// Chat endpoints
export const CHAT_ENDPOINTS = {
  CONVERSATIONS: `${BASE_URLS.CHAT}/conversations`,
  MESSAGES: `${BASE_URLS.CHAT}/messages`,
  SEND_MESSAGE: `${BASE_URLS.CHAT}/send`,
  CREATE_GROUP: `${BASE_URLS.CHAT}/group/create`,
  JOIN_GROUP: `${BASE_URLS.CHAT}/group/join`,
  LEAVE_GROUP: `${BASE_URLS.CHAT}/group/leave`,
  DELETE_MESSAGE: `${BASE_URLS.CHAT}/messages/delete`,
  MARK_AS_READ: `${BASE_URLS.CHAT}/messages/read`,
};

// Video endpoints
export const VIDEO_ENDPOINTS = {
  UPLOAD: `${BASE_URLS.VIDEO}/upload`,
  GET_VIDEO: `${BASE_URLS.VIDEO}/`,
  UPDATE_VIDEO: `${BASE_URLS.VIDEO}/`,
  DELETE_VIDEO: `${BASE_URLS.VIDEO}/`,
  LIKE_VIDEO: `${BASE_URLS.VIDEO}/like`,
  COMMENT_VIDEO: `${BASE_URLS.VIDEO}/comment`,
  PLAYLISTS: `${BASE_URLS.VIDEO}/playlists`,
  CREATE_PLAYLIST: `${BASE_URLS.VIDEO}/playlists/create`,
  ADD_TO_PLAYLIST: `${BASE_URLS.VIDEO}/playlists/add`,
  MY_VIDEOS: `${BASE_URLS.VIDEO}/my-videos`,
};

// Community endpoints
export const COMMUNITY_ENDPOINTS = {
  LIST: `${BASE_URLS.COMMUNITY}/list`,
  JOIN: `${BASE_URLS.COMMUNITY}/join`,
  LEAVE: `${BASE_URLS.COMMUNITY}/leave`,
  POSTS: `${BASE_URLS.COMMUNITY}/posts`,
  CREATE_POST: `${BASE_URLS.COMMUNITY}/posts/create`,
  MEMBERS: `${BASE_URLS.COMMUNITY}/members`,
  MODERATORS: `${BASE_URLS.COMMUNITY}/moderators`,
  REPORT_CONTENT: `${BASE_URLS.COMMUNITY}/report`,
};

// Job endpoints
export const JOB_ENDPOINTS = {
  LISTINGS: `${BASE_URLS.JOBS}/listings`,
  CREATE: `${BASE_URLS.JOBS}/create`,
  GET_JOB: `${BASE_URLS.JOBS}/`,
  APPLY: `${BASE_URLS.JOBS}/apply`,
  MY_APPLICATIONS: `${BASE_URLS.JOBS}/applications`,
  MY_POSTED_JOBS: `${BASE_URLS.JOBS}/posted`,
  SAVE_JOB: `${BASE_URLS.JOBS}/save`,
  SEARCH_JOBS: `${BASE_URLS.JOBS}/search`,
};

// Knowledge endpoints
export const KNOWLEDGE_ENDPOINTS = {
  QUESTIONS: `${BASE_URLS.KNOWLEDGE}/questions`,
  ANSWERS: `${BASE_URLS.KNOWLEDGE}/answers`,
  ASK_QUESTION: `${BASE_URLS.KNOWLEDGE}/ask`,
  ANSWER_QUESTION: `${BASE_URLS.KNOWLEDGE}/answer`,
  MY_QUESTIONS: `${BASE_URLS.KNOWLEDGE}/my-questions`,
  MY_ANSWERS: `${BASE_URLS.KNOWLEDGE}/my-answers`,
  EXPERT_MATCH: `${BASE_URLS.KNOWLEDGE}/match-expert`,
  RANK_ANSWER: `${BASE_URLS.KNOWLEDGE}/rank-answer`,
};

// Combine all endpoints
export const API_ENDPOINTS = {
  AUTH: AUTH_ENDPOINTS,
  USERS: USER_ENDPOINTS,
  CONTENT: CONTENT_ENDPOINTS,
  SOCIAL: SOCIAL_ENDPOINTS,
  NOTIFICATIONS: NOTIFICATION_ENDPOINTS,
  SEARCH: SEARCH_ENDPOINTS,
  PAYMENTS: PAYMENT_ENDPOINTS,
  ECOMMERCE: ECOMMERCE_ENDPOINTS,
  EVENTS: EVENTS_ENDPOINTS,
  CHAT: CHAT_ENDPOINTS,
  VIDEO: VIDEO_ENDPOINTS,
  COMMUNITY: COMMUNITY_ENDPOINTS,
  JOBS: JOB_ENDPOINTS,
  KNOWLEDGE: KNOWLEDGE_ENDPOINTS,
};