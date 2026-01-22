import 'package:go_router/go_router.dart';

// Import all miniapps route generators
import 'package:nexliox_mobile/miniapps/quickcast/screens/home_screen.dart';
import 'package:nexliox_mobile/miniapps/quickcast/screens/profile_own_screen.dart';
import 'package:nexliox_mobile/miniapps/quickcast/screens/tweet_detail_screen.dart';
import 'package:nexliox_mobile/miniapps/quickcast/screens/compose_tweet_screen.dart';
import 'package:nexliox_mobile/miniapps/quickcast/screens/explore_screen.dart';
import 'package:nexliox_mobile/miniapps/quickcast/screens/notifications_screen.dart';
import 'package:nexliox_mobile/miniapps/quickcast/screens/messages_screen.dart';
import 'package:nexliox_mobile/miniapps/quickcast/screens/bookmarks_screen.dart';
import 'package:nexliox_mobile/miniapps/quickcast/screens/login_screen.dart';
import 'package:nexliox_mobile/miniapps/quickcast/screens/signup_screen.dart';
import 'package:nexliox_mobile/miniapps/quickcast/screens/media_viewer_screen.dart';
import 'package:nexliox_mobile/miniapps/quickcast/screens/lists_screen.dart';
import 'package:nexliox_mobile/miniapps/quickcast/screens/topic_screen.dart';
import 'package:nexliox_mobile/miniapps/hivesphere/routes/app_routes.dart'
    as hivesphere_routes;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/account_security_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/all_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/automod_configuration_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/best_hot_new_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/chat_live_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/coins_awards_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/community_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/connected_apps_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/content_moderation_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/create_community_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/create_post_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/custom_feeds_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/error_page_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/explore_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/help_support_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/history_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/hivesphere_content_preferences_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/hivesphere_login_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/hivesphere_message_requests_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/hivesphere_password_reset_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/hivesphere_search_results_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/hivesphere_signup_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/home_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/messages_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/mod_queue_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/notification_settings_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/notifications_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/popular_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/premium_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/privacy_safety_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/profile_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/profile_settings_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/reports_insights_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/saved_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/search_filters_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/search_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/settings_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/user_moderation_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/hivesphere/screens/user_settings_screen.dart'
    as hivesphere;
import 'package:nexliox_mobile/miniapps/pixora/routes/app_routes.dart'
    as pixora_routes;
import 'package:nexliox_mobile/miniapps/pinglo/routes/app_routes.dart'
    as pinglo_routes;
import 'package:nexliox_mobile/miniapps/pinglo/screens/account_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/archived_chats_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/backup_progress_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/backup_restore_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/blocked_contacts_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/broadcast_list_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/business_profile_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/call_history_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/calls_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/cart_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/catalog_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/chats_list_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/chats_settings_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/communities_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/community_chat_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/error_banned_account_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/group_call_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/group_chat_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/help_support_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/linked_devices_management_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/linked_devices_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/media_gallery_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/media_links_docs_viewer_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/media_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/message_info_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/message_requests_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/new_chat_contacts_list_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/notifications_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/one_to_one_chat_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/orders_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/otp_verification_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/phone_number_entry_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/photo_capture_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/privacy_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/product_detail_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/profile_own_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/profile_setup_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/quick_replies_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/security_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/settings_home_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/status_creation_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/status_viewer_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/stickers_gif_picker_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/storage_data_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/terms_privacy_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/updates_status_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/verification_otp_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/video_call_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/video_capture_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/voice_call_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/pinglo/screens/voice_message_player_screen.dart'
    as pinglo;
import 'package:nexliox_mobile/miniapps/questora/routes/app_routes.dart'
    as questora_routes;
import 'package:nexliox_mobile/miniapps/visiondesk/routes/app_routes.dart'
    as visiondesk_routes;

// Import VisionDesk screens
import 'package:nexliox_mobile/miniapps/visiondesk/screens/dashboard_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/content_videos_list_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/shorts_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/live_streaming_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/posts_community_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/playlists_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/podcasts_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/analytics_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/comments_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/subtitles_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/copyright_claims_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/video_upload_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/overview_analytics_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/content_analytics_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/audience_analytics_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/revenue_analytics_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/real_time_analytics_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/advanced_analytics_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/comments_moderation_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/held_for_review_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/mentions_replies_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/community_settings_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/subtitles_list_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/add_edit_subtitles_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/auto_generated_captions_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/content_id_matches_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/dispute_management_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/monetization_status_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/ad_suitability_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/channel_customization_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/branding_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/basic_info_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/feature_eligibility_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/upload_defaults_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/permissions_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/notifications_inbox_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/tasks_alerts_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/payouts_earnings_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/payment_settings_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/tax_information_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/login_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/error_restricted_features_screen.dart';
import 'package:nexliox_mobile/miniapps/visiondesk/screens/help_feedback_screen.dart';

// Import other mini-app screens as needed
import 'package:nexliox_mobile/miniapps/pixora/screens/home_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/profile_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/profile_other_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/explore_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/reels_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/messages_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/notifications_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/save_collections_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/create_menu_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/post_detail_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/feed_post_viewer_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/carousel_viewer_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/reels_viewer_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/stories_viewer_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/live_video_viewer_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/media_viewer_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/comments_thread_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/likes_reactions_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/create_post_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/photo_editor_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/video_editor_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/reel_editor_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/story_editor_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/live_setup_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/drafts_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/search_results_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/search_filters_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/hashtag_page_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/audio_music_page_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/location_page_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/chat_conversation_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/group_chat_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/message_requests_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/vanish_mode_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/account_settings_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/privacy_security_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/notification_settings_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/ads_promotions_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/monetization_badges_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/creator_dashboard_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/insights_analytics_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/linked_accounts_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/ads_manager_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/campaign_creation_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/business_profile_settings_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/shopping_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/orders_payments_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/login_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/signup_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/password_reset_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/two_factor_auth_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/restricted_account_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/error_page_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/help_center_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/pixora/screens/support_reporting_screen.dart'
    as pixora;
import 'package:nexliox_mobile/miniapps/prolink/screens/home_screen.dart'
    as prolink;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_account_settings_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_ads_dashboard_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_analytics_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_blogs_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_bookmarks_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_communities_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_companies_directory_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_compose_question_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_content_preferences_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_create_post_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_error_suspended_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_explore_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_following_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_hashtag_page_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_help_support_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_home_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_jobs_discovery_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_language_settings_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_lists_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_login_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_media_viewer_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_messages_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_message_requests_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_moderation_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_moderator_dashboard_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_monetization_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_more_menu_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_newsletter_management_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_newsletter_view_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_notification_settings_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_notifications_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_password_reset_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_people_directory_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_people_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_poll_view_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_privacy_settings_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_reactions_comments_view_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_saved_questions_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_search_filters_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_security_settings_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_signup_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_spaces_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_topic_skill_page_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_trending_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/questora/screens/questora_user_moderation_screen.dart'
    as questora;
import 'package:nexliox_mobile/miniapps/nexmart/screens/home_screen.dart'
    as nexmart;
import 'package:nexliox_mobile/miniapps/streamsphere/screens/home_screen.dart'
    as streamsphere;
// Additional StreamSphere screens

class GlobalRouteGenerator {
  static GoRouter createRouter() {
    return GoRouter(
      initialLocation: '/quickcast/home',
      routes: [
        // QuickCast routes (using existing route generator)
        ..._getQuickCastRoutes(),

        // VisionDesk routes - only including screens without required parameters
        GoRoute(
          path: visiondesk_routes.AppRoutes.home,
          name: 'visiondesk-home',
          builder: (context, state) => const VisionDeskDashboardScreen(),
        ),
        GoRoute(
          path: visiondesk_routes.AppRoutes.dashboard,
          name: 'visiondesk-dashboard',
          builder: (context, state) => const VisionDeskDashboardScreen(),
        ),
        GoRoute(
          path: '/visiondesk/content-videos-list',
          name: 'visiondesk-content-videos-list',
          builder: (context, state) =>
              const VisionDeskContentVideosListScreen(),
        ),
        GoRoute(
          path: '/visiondesk/shorts',
          name: 'visiondesk-shorts',
          builder: (context, state) => const VisionDeskShortsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/live-streaming',
          name: 'visiondesk-live-streaming',
          builder: (context, state) => const VisionDeskLiveStreamingScreen(),
        ),
        GoRoute(
          path: '/visiondesk/posts-community',
          name: 'visiondesk-posts-community',
          builder: (context, state) => const VisionDeskPostsCommunityScreen(),
        ),
        GoRoute(
          path: '/visiondesk/playlists',
          name: 'visiondesk-playlists',
          builder: (context, state) => const VisionDeskPlaylistsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/podcasts',
          name: 'visiondesk-podcasts',
          builder: (context, state) => const VisionDeskPodcastsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/analytics',
          name: 'visiondesk-analytics',
          builder: (context, state) => const AnalyticsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/comments',
          name: 'visiondesk-comments',
          builder: (context, state) => const VisionDeskCommentsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/subtitles',
          name: 'visiondesk-subtitles',
          builder: (context, state) => const VisionDeskSubtitlesScreen(),
        ),
        GoRoute(
          path: '/visiondesk/copyright',
          name: 'visiondesk-copyright',
          builder: (context, state) => const VisionDeskCopyrightClaimsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/video-upload',
          name: 'visiondesk-video-upload',
          builder: (context, state) => const VisionDeskVideoUploadScreen(),
        ),
        GoRoute(
          path: '/visiondesk/overview-analytics',
          name: 'visiondesk-overview-analytics',
          builder: (context, state) =>
              const VisionDeskOverviewAnalyticsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/content-analytics',
          name: 'visiondesk-content-analytics',
          builder: (context, state) => const VisionDeskContentAnalyticsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/audience-analytics',
          name: 'visiondesk-audience-analytics',
          builder: (context, state) =>
              const VisionDeskAudienceAnalyticsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/revenue-analytics',
          name: 'visiondesk-revenue-analytics',
          builder: (context, state) => const VisionDeskRevenueAnalyticsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/real-time-analytics',
          name: 'visiondesk-real-time-analytics',
          builder: (context, state) =>
              const VisionDeskRealTimeAnalyticsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/advanced-analytics',
          name: 'visiondesk-advanced-analytics',
          builder: (context, state) =>
              const VisionDeskAdvancedAnalyticsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/comments-moderation',
          name: 'visiondesk-comments-moderation',
          builder: (context, state) =>
              const VisionDeskCommentsModerationScreen(),
        ),
        GoRoute(
          path: '/visiondesk/held-for-review',
          name: 'visiondesk-held-for-review',
          builder: (context, state) => const VisionDeskHeldForReviewScreen(),
        ),
        GoRoute(
          path: '/visiondesk/mentions-replies',
          name: 'visiondesk-mentions-replies',
          builder: (context, state) => const VisionDeskMentionsRepliesScreen(),
        ),
        GoRoute(
          path: '/visiondesk/community-settings',
          name: 'visiondesk-community-settings',
          builder: (context, state) =>
              const VisionDeskCommunitySettingsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/subtitles-list',
          name: 'visiondesk-subtitles-list',
          builder: (context, state) => const VisionDeskSubtitlesListScreen(),
        ),
        GoRoute(
          path: '/visiondesk/add-edit-subtitles',
          name: 'visiondesk-add-edit-subtitles',
          builder: (context, state) => const VisionDeskAddEditSubtitlesScreen(),
        ),
        GoRoute(
          path: '/visiondesk/auto-generated-captions',
          name: 'visiondesk-auto-generated-captions',
          builder: (context, state) =>
              const VisionDeskAutoGeneratedCaptionsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/content-id-matches',
          name: 'visiondesk-content-id-matches',
          builder: (context, state) => const VisionDeskContentIdMatchesScreen(),
        ),
        GoRoute(
          path: '/visiondesk/dispute-management',
          name: 'visiondesk-dispute-management',
          builder: (context, state) =>
              const VisionDeskDisputeManagementScreen(),
        ),
        GoRoute(
          path: '/visiondesk/monetization-status',
          name: 'visiondesk-monetization-status',
          builder: (context, state) =>
              const VisionDeskMonetizationStatusScreen(),
        ),
        GoRoute(
          path: '/visiondesk/ad-suitability',
          name: 'visiondesk-ad-suitability',
          builder: (context, state) => const VisionDeskAdSuitabilityScreen(),
        ),
        GoRoute(
          path: '/visiondesk/channel-customization',
          name: 'visiondesk-channel-customization',
          builder: (context, state) =>
              const VisionDeskChannelCustomizationScreen(),
        ),
        GoRoute(
          path: '/visiondesk/branding',
          name: 'visiondesk-branding',
          builder: (context, state) => const VisionDeskBrandingScreen(),
        ),
        GoRoute(
          path: '/visiondesk/basic-info',
          name: 'visiondesk-basic-info',
          builder: (context, state) => const VisionDeskBasicInfoScreen(),
        ),
        GoRoute(
          path: '/visiondesk/feature-eligibility',
          name: 'visiondesk-feature-eligibility',
          builder: (context, state) =>
              const VisionDeskFeatureEligibilityScreen(),
        ),
        GoRoute(
          path: '/visiondesk/upload-defaults',
          name: 'visiondesk-upload-defaults',
          builder: (context, state) => const VisionDeskUploadDefaultsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/permissions',
          name: 'visiondesk-permissions',
          builder: (context, state) => const VisionDeskPermissionsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/notifications-inbox',
          name: 'visiondesk-notifications-inbox',
          builder: (context, state) =>
              const VisionDeskNotificationsInboxScreen(),
        ),
        GoRoute(
          path: '/visiondesk/tasks-alerts',
          name: 'visiondesk-tasks-alerts',
          builder: (context, state) => const VisionDeskTasksAlertsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/payouts-earnings',
          name: 'visiondesk-payouts-earnings',
          builder: (context, state) => const VisionDeskPayoutsEarningsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/payment-settings',
          name: 'visiondesk-payment-settings',
          builder: (context, state) => const VisionDeskPaymentSettingsScreen(),
        ),
        GoRoute(
          path: '/visiondesk/tax-information',
          name: 'visiondesk-tax-information',
          builder: (context, state) => const VisionDeskTaxInformationScreen(),
        ),
        GoRoute(
          path: visiondesk_routes.AppRoutes.login,
          name: 'visiondesk-login',
          builder: (context, state) => const VisionDeskLoginScreen(),
        ),
        GoRoute(
          path: '/visiondesk/error-restricted',
          name: 'visiondesk-error-restricted',
          builder: (context, state) =>
              const VisionDeskErrorRestrictedFeaturesScreen(),
        ),
        GoRoute(
          path: '/visiondesk/help-feedback',
          name: 'visiondesk-help-feedback',
          builder: (context, state) => const VisionDeskHelpFeedbackScreen(),
        ),

        // Add routes for other mini-apps as needed
        GoRoute(
          path: '/hivesphere/home',
          name: 'hivesphere-home',
          builder: (context, state) => const hivesphere.HiveSphereHomeScreen(),
        ),
        GoRoute(
          path: hivesphere_routes.AppRoutes.profile,
          name: 'hivesphere-profile',
          builder: (context, state) =>
              const hivesphere.HiveSphereProfileScreen(),
        ),
        GoRoute(
          path: hivesphere_routes.AppRoutes.createPost,
          name: 'hivesphere-create-post',
          builder: (context, state) =>
              const hivesphere.HiveSphereCreatePostScreen(),
        ),
        GoRoute(
          path: hivesphere_routes.AppRoutes.search,
          name: 'hivesphere-search',
          builder: (context, state) =>
              const hivesphere.HiveSphereSearchScreen(),
        ),
        GoRoute(
          path: hivesphere_routes.AppRoutes.notifications,
          name: 'hivesphere-notifications',
          builder: (context, state) =>
              const hivesphere.HiveSphereNotificationsScreen(),
        ),
        GoRoute(
          path: hivesphere_routes.AppRoutes.messages,
          name: 'hivesphere-messages',
          builder: (context, state) =>
              const hivesphere.HiveSphereMessagesScreen(),
        ),
        GoRoute(
          path: hivesphere_routes.AppRoutes.settings,
          name: 'hivesphere-settings',
          builder: (context, state) =>
              const hivesphere.HiveSphereSettingsScreen(),
        ),
        GoRoute(
          path: hivesphere_routes.AppRoutes.login,
          name: 'hivesphere-login',
          builder: (context, state) => const hivesphere.HiveSphereLoginScreen(),
        ),
        GoRoute(
          path: hivesphere_routes.AppRoutes.register,
          name: 'hivesphere-signup',
          builder: (context, state) =>
              const hivesphere.HiveSphereSignupScreen(),
        ),
        GoRoute(
          path: hivesphere_routes.AppRoutes.communities,
          name: 'hivesphere-communities',
          builder: (context, state) =>
              const hivesphere.HiveSphereCommunityScreen(),
        ),
        GoRoute(
          path: hivesphere_routes.AppRoutes.explore,
          name: 'hivesphere-explore',
          builder: (context, state) =>
              const hivesphere.HiveSphereExploreScreen(),
        ),
        GoRoute(
          path: hivesphere_routes.AppRoutes.createCommunity,
          name: 'hivesphere-create-community',
          builder: (context, state) =>
              const hivesphere.HiveSphereCreateCommunityScreen(),
        ),
        GoRoute(
          path: '/hivesphere/account-security',
          name: 'hivesphere-account-security',
          builder: (context, state) =>
              const hivesphere.HiveSphereAccountSecurityScreen(),
        ),
        GoRoute(
          path: '/hivesphere/all',
          name: 'hivesphere-all',
          builder: (context, state) => const hivesphere.HiveSphereAllScreen(),
        ),
        GoRoute(
          path: '/hivesphere/automod-configuration',
          name: 'hivesphere-automod-configuration',
          builder: (context, state) =>
              const hivesphere.HiveSphereAutomodConfigurationScreen(),
        ),
        GoRoute(
          path: '/hivesphere/best-hot-new',
          name: 'hivesphere-best-hot-new',
          builder: (context, state) =>
              const hivesphere.HiveSphereBestHotNewScreen(),
        ),
        GoRoute(
          path: '/hivesphere/chat-live',
          name: 'hivesphere-chat-live',
          builder: (context, state) =>
              const hivesphere.HiveSphereChatLiveScreen(),
        ),
        GoRoute(
          path: '/hivesphere/coins-awards',
          name: 'hivesphere-coins-awards',
          builder: (context, state) =>
              const hivesphere.HiveSphereCoinsAwardsScreen(),
        ),
        GoRoute(
          path: '/hivesphere/connected-apps',
          name: 'hivesphere-connected-apps',
          builder: (context, state) =>
              const hivesphere.HiveSphereConnectedAppsScreen(),
        ),
        GoRoute(
          path: '/hivesphere/content-moderation',
          name: 'hivesphere-content-moderation',
          builder: (context, state) =>
              const hivesphere.HiveSphereContentModerationScreen(),
        ),

        GoRoute(
          path: '/hivesphere/custom-feeds',
          name: 'hivesphere-custom-feeds',
          builder: (context, state) =>
              const hivesphere.HiveSphereCustomFeedsScreen(),
        ),
        GoRoute(
          path: '/hivesphere/error-page',
          name: 'hivesphere-error-page',
          builder: (context, state) =>
              const hivesphere.HiveSphereErrorPageScreen(),
        ),
        GoRoute(
          path: '/hivesphere/help-support',
          name: 'hivesphere-help-support',
          builder: (context, state) =>
              const hivesphere.HiveSphereHelpSupportScreen(),
        ),
        GoRoute(
          path: '/hivesphere/history',
          name: 'hivesphere-history',
          builder: (context, state) =>
              const hivesphere.HiveSphereHistoryScreen(),
        ),
        GoRoute(
          path: '/hivesphere/content-preferences',
          name: 'hivesphere-content-preferences',
          builder: (context, state) =>
              const hivesphere.HiveSphereContentPreferencesScreen(),
        ),
        GoRoute(
          path: '/hivesphere/message-requests',
          name: 'hivesphere-message-requests',
          builder: (context, state) =>
              const hivesphere.HiveSphereMessageRequestsScreen(),
        ),
        GoRoute(
          path: '/hivesphere/password-reset',
          name: 'hivesphere-password-reset',
          builder: (context, state) =>
              const hivesphere.HiveSpherePasswordResetScreen(),
        ),
        GoRoute(
          path: '/hivesphere/search-results',
          name: 'hivesphere-search-results',
          builder: (context, state) =>
              const hivesphere.HiveSphereSearchResultsScreen(),
        ),
        GoRoute(
          path: '/hivesphere/mod-queue',
          name: 'hivesphere-mod-queue',
          builder: (context, state) =>
              const hivesphere.HiveSphereModQueueScreen(),
        ),
        GoRoute(
          path: '/hivesphere/notification-settings',
          name: 'hivesphere-notification-settings',
          builder: (context, state) =>
              const hivesphere.HiveSphereNotificationSettingsScreen(),
        ),
        GoRoute(
          path: '/hivesphere/popular',
          name: 'hivesphere-popular',
          builder: (context, state) =>
              const hivesphere.HiveSpherePopularScreen(),
        ),
        GoRoute(
          path: '/hivesphere/premium',
          name: 'hivesphere-premium',
          builder: (context, state) =>
              const hivesphere.HiveSpherePremiumScreen(),
        ),
        GoRoute(
          path: '/hivesphere/privacy-safety',
          name: 'hivesphere-privacy-safety',
          builder: (context, state) =>
              const hivesphere.HiveSpherePrivacySafetyScreen(),
        ),
        GoRoute(
          path: '/hivesphere/profile-settings',
          name: 'hivesphere-profile-settings',
          builder: (context, state) =>
              const hivesphere.HiveSphereProfileSettingsScreen(),
        ),
        GoRoute(
          path: '/hivesphere/reports-insights',
          name: 'hivesphere-reports-insights',
          builder: (context, state) =>
              const hivesphere.HiveSphereReportsInsightsScreen(),
        ),
        GoRoute(
          path: '/hivesphere/saved',
          name: 'hivesphere-saved',
          builder: (context, state) => const hivesphere.HiveSphereSavedScreen(),
        ),
        GoRoute(
          path: '/hivesphere/search-filters',
          name: 'hivesphere-search-filters',
          builder: (context, state) =>
              const hivesphere.HiveSphereSearchFiltersScreen(),
        ),
        GoRoute(
          path: '/hivesphere/user-moderation',
          name: 'hivesphere-user-moderation',
          builder: (context, state) =>
              const hivesphere.HiveSphereUserModerationScreen(),
        ),
        GoRoute(
          path: '/hivesphere/user-settings',
          name: 'hivesphere-user-settings',
          builder: (context, state) =>
              const hivesphere.HiveSphereUserSettingsScreen(),
        ),
        GoRoute(
          path: '/pixora/home',
          name: 'pixora-home',
          builder: (context, state) => const pixora.PixoraHomeScreen(),
        ),
        GoRoute(
          path: pixora_routes.AppRoutes.profile,
          name: 'pixora-profile',
          builder: (context, state) => const pixora.PixoraProfileScreen(),
        ),
        GoRoute(
          path: '/pixora/profile-other',
          name: 'pixora-profile-other',
          builder: (context, state) => const pixora.PixoraProfileOtherScreen(),
        ),
        GoRoute(
          path: pixora_routes.AppRoutes.explore,
          name: 'pixora-explore',
          builder: (context, state) => const pixora.PixoraExploreScreen(),
        ),
        GoRoute(
          path: pixora_routes.AppRoutes.reels,
          name: 'pixora-reels',
          builder: (context, state) => const pixora.PixoraReelsScreen(),
        ),
        GoRoute(
          path: pixora_routes.AppRoutes.messages,
          name: 'pixora-messages',
          builder: (context, state) => const pixora.PixoraMessagesScreen(),
        ),
        GoRoute(
          path: pixora_routes.AppRoutes.notifications,
          name: 'pixora-notifications',
          builder: (context, state) => const pixora.PixoraNotificationsScreen(),
        ),
        GoRoute(
          path: pixora_routes.AppRoutes.savedPosts,
          name: 'pixora-saved-posts',
          builder: (context, state) =>
              const pixora.PixoraSaveCollectionsScreen(),
        ),
        GoRoute(
          path: pixora_routes.AppRoutes.createPost,
          name: 'pixora-create-menu',
          builder: (context, state) => const pixora.PixoraCreateMenuScreen(),
        ),
        GoRoute(
          path: pixora_routes.AppRoutes.postDetail,
          name: 'pixora-post-detail',
          builder: (context, state) => const pixora.PixoraPostDetailScreen(),
        ),
        GoRoute(
          path: '/pixora/feed-post-viewer',
          name: 'pixora-feed-post-viewer',
          builder: (context, state) =>
              const pixora.PixoraFeedPostViewerScreen(),
        ),
        GoRoute(
          path: '/pixora/carousel-viewer',
          name: 'pixora-carousel-viewer',
          builder: (context, state) =>
              const pixora.PixoraCarouselViewerScreen(),
        ),
        GoRoute(
          path: '/pixora/reels-viewer',
          name: 'pixora-reels-viewer',
          builder: (context, state) => const pixora.PixoraReelsViewerScreen(),
        ),
        GoRoute(
          path: '/pixora/stories-viewer',
          name: 'pixora-stories-viewer',
          builder: (context, state) => const pixora.PixoraStoriesViewerScreen(),
        ),
        GoRoute(
          path: '/pixora/live-video-viewer',
          name: 'pixora-live-video-viewer',
          builder: (context, state) =>
              const pixora.PixoraLiveVideoViewerScreen(),
        ),
        GoRoute(
          path: '/pixora/media-viewer',
          name: 'pixora-media-viewer',
          builder: (context, state) => const pixora.PixoraMediaViewerScreen(),
        ),
        GoRoute(
          path: '/pixora/comments-thread',
          name: 'pixora-comments-thread',
          builder: (context, state) =>
              const pixora.PixoraCommentsThreadScreen(),
        ),
        GoRoute(
          path: '/pixora/likes-reactions',
          name: 'pixora-likes-reactions',
          builder: (context, state) =>
              const pixora.PixoraLikesReactionsScreen(),
        ),
        GoRoute(
          path: '/pixora/create-post',
          name: 'pixora-create-post',
          builder: (context, state) => const pixora.PixoraCreatePostScreen(),
        ),
        GoRoute(
          path: '/pixora/photo-editor',
          name: 'pixora-photo-editor',
          builder: (context, state) => const pixora.PixoraPhotoEditorScreen(),
        ),
        GoRoute(
          path: '/pixora/video-editor',
          name: 'pixora-video-editor',
          builder: (context, state) => const pixora.PixoraVideoEditorScreen(),
        ),
        GoRoute(
          path: '/pixora/reel-editor',
          name: 'pixora-reel-editor',
          builder: (context, state) => const pixora.PixoraReelEditorScreen(),
        ),
        GoRoute(
          path: '/pixora/story-editor',
          name: 'pixora-story-editor',
          builder: (context, state) => const pixora.PixoraStoryEditorScreen(),
        ),
        GoRoute(
          path: '/pixora/live-setup',
          name: 'pixora-live-setup',
          builder: (context, state) => const pixora.PixoraLiveSetupScreen(),
        ),
        GoRoute(
          path: '/pixora/drafts',
          name: 'pixora-drafts',
          builder: (context, state) => const pixora.PixoraDraftsScreen(),
        ),
        GoRoute(
          path: '/pixora/search-results',
          name: 'pixora-search-results',
          builder: (context, state) => const pixora.PixoraSearchResultsScreen(),
        ),
        GoRoute(
          path: '/pixora/search-filters',
          name: 'pixora-search-filters',
          builder: (context, state) => const pixora.PixoraSearchFiltersScreen(),
        ),
        GoRoute(
          path: '/pixora/hashtag-page',
          name: 'pixora-hashtag-page',
          builder: (context, state) => const pixora.PixoraHashtagPageScreen(),
        ),
        GoRoute(
          path: '/pixora/audio-music-page',
          name: 'pixora-audio-music-page',
          builder: (context, state) =>
              const pixora.PixoraAudioMusicPageScreen(),
        ),
        GoRoute(
          path: '/pixora/location-page',
          name: 'pixora-location-page',
          builder: (context, state) => const pixora.PixoraLocationPageScreen(),
        ),
        GoRoute(
          path: '/pixora/chat-conversation',
          name: 'pixora-chat-conversation',
          builder: (context, state) =>
              const pixora.PixoraChatConversationScreen(),
        ),
        GoRoute(
          path: '/pixora/group-chat',
          name: 'pixora-group-chat',
          builder: (context, state) => const pixora.PixoraGroupChatScreen(),
        ),
        GoRoute(
          path: '/pixora/message-requests',
          name: 'pixora-message-requests',
          builder: (context, state) =>
              const pixora.PixoraMessageRequestsScreen(),
        ),
        GoRoute(
          path: '/pixora/vanish-mode',
          name: 'pixora-vanish-mode',
          builder: (context, state) => const pixora.PixoraVanishModeScreen(),
        ),
        GoRoute(
          path: pixora_routes.AppRoutes.settings,
          name: 'pixora-account-settings',
          builder: (context, state) =>
              const pixora.PixoraAccountSettingsScreen(),
        ),
        GoRoute(
          path: '/pixora/privacy-security',
          name: 'pixora-privacy-security',
          builder: (context, state) =>
              const pixora.PixoraPrivacySecurityScreen(),
        ),
        GoRoute(
          path: '/pixora/notification-settings',
          name: 'pixora-notification-settings',
          builder: (context, state) =>
              const pixora.PixoraNotificationSettingsScreen(),
        ),
        GoRoute(
          path: '/pixora/ads-promotions',
          name: 'pixora-ads-promotions',
          builder: (context, state) => const pixora.PixoraAdsPromotionsScreen(),
        ),
        GoRoute(
          path: '/pixora/monetization-badges',
          name: 'pixora-monetization-badges',
          builder: (context, state) =>
              const pixora.PixoraMonetizationBadgesScreen(),
        ),
        GoRoute(
          path: '/pixora/creator-dashboard',
          name: 'pixora-creator-dashboard',
          builder: (context, state) =>
              const pixora.PixoraCreatorDashboardScreen(),
        ),
        GoRoute(
          path: '/pixora/insights-analytics',
          name: 'pixora-insights-analytics',
          builder: (context, state) =>
              const pixora.PixoraInsightsAnalyticsScreen(),
        ),
        GoRoute(
          path: '/pixora/linked-accounts',
          name: 'pixora-linked-accounts',
          builder: (context, state) =>
              const pixora.PixoraLinkedAccountsScreen(),
        ),
        GoRoute(
          path: '/pixora/ads-manager',
          name: 'pixora-ads-manager',
          builder: (context, state) => const pixora.PixoraAdsManagerScreen(),
        ),
        GoRoute(
          path: '/pixora/campaign-creation',
          name: 'pixora-campaign-creation',
          builder: (context, state) =>
              const pixora.PixoraCampaignCreationScreen(),
        ),
        GoRoute(
          path: '/pixora/business-profile-settings',
          name: 'pixora-business-profile-settings',
          builder: (context, state) =>
              const pixora.PixoraBusinessProfileSettingsScreen(),
        ),
        GoRoute(
          path: '/pixora/shopping',
          name: 'pixora-shopping',
          builder: (context, state) => const pixora.PixoraShoppingScreen(),
        ),
        GoRoute(
          path: '/pixora/orders-payments',
          name: 'pixora-orders-payments',
          builder: (context, state) =>
              const pixora.PixoraOrdersPaymentsScreen(),
        ),
        GoRoute(
          path: pixora_routes.AppRoutes.login,
          name: 'pixora-login',
          builder: (context, state) => const pixora.PixoraLoginScreen(),
        ),
        GoRoute(
          path: pixora_routes.AppRoutes.register,
          name: 'pixora-signup',
          builder: (context, state) => const pixora.PixoraSignupScreen(),
        ),
        GoRoute(
          path: '/pixora/password-reset',
          name: 'pixora-password-reset',
          builder: (context, state) => const pixora.PixoraPasswordResetScreen(),
        ),
        GoRoute(
          path: '/pixora/two-factor-auth',
          name: 'pixora-two-factor-auth',
          builder: (context, state) => const pixora.PixoraTwoFactorAuthScreen(),
        ),
        GoRoute(
          path: '/pixora/restricted-account',
          name: 'pixora-restricted-account',
          builder: (context, state) =>
              const pixora.PixoraRestrictedAccountScreen(),
        ),
        GoRoute(
          path: '/pixora/error-page',
          name: 'pixora-error-page',
          builder: (context, state) => const pixora.PixoraErrorPageScreen(),
        ),
        GoRoute(
          path: '/pixora/help-center',
          name: 'pixora-help-center',
          builder: (context, state) => const pixora.PixoraHelpCenterScreen(),
        ),
        GoRoute(
          path: '/pixora/support-reporting',
          name: 'pixora-support-reporting',
          builder: (context, state) =>
              const pixora.PixoraSupportReportingScreen(),
        ),
        GoRoute(
          path: '/pinglo/chats',
          name: 'pinglo-chats',
          builder: (context, state) => const pinglo.PingloChatsListScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.profile,
          name: 'pinglo-profile',
          builder: (context, state) => const pinglo.PingloProfileOwnScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.contacts,
          name: 'pinglo-contacts',
          builder: (context, state) =>
              const pinglo.PingloNewChatContactsListScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.newChat,
          name: 'pinglo-new-chat',
          builder: (context, state) =>
              const pinglo.PingloNewChatContactsListScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.groupChat,
          name: 'pinglo-group-chat',
          builder: (context, state) => const pinglo.PingloGroupChatScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.settings,
          name: 'pinglo-settings',
          builder: (context, state) => const pinglo.PingloSettingsHomeScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.login,
          name: 'pinglo-login',
          builder: (context, state) => const pinglo.PingloProfileSetupScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.register,
          name: 'pinglo-register',
          builder: (context, state) =>
              const pinglo.PingloPhoneNumberEntryScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.status,
          name: 'pinglo-status',
          builder: (context, state) => const pinglo.PingloStatusViewerScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.calls,
          name: 'pinglo-calls',
          builder: (context, state) => const pinglo.PingloCallsScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.media,
          name: 'pinglo-media',
          builder: (context, state) => const pinglo.PingloMediaScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.documents,
          name: 'pinglo-documents',
          builder: (context, state) =>
              const pinglo.PingloMediaLinksDocsViewerScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.notifications,
          name: 'pinglo-notifications',
          builder: (context, state) => const pinglo.PingloNotificationsScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.privacy,
          name: 'pinglo-privacy',
          builder: (context, state) => const pinglo.PingloPrivacyScreen(),
        ),
        GoRoute(
          path: pinglo_routes.AppRoutes.security,
          name: 'pinglo-security',
          builder: (context, state) => const pinglo.PingloSecurityScreen(),
        ),
        GoRoute(
          path: '/pinglo/account',
          name: 'pinglo-account',
          builder: (context, state) => const pinglo.PingloAccountScreen(),
        ),
        GoRoute(
          path: '/pinglo/archived-chats',
          name: 'pinglo-archived-chats',
          builder: (context, state) => const pinglo.PingloArchivedChatsScreen(),
        ),
        GoRoute(
          path: '/pinglo/backup-progress',
          name: 'pinglo-backup-progress',
          builder: (context, state) =>
              const pinglo.PingloBackupProgressScreen(),
        ),
        GoRoute(
          path: '/pinglo/backup-restore',
          name: 'pinglo-backup-restore',
          builder: (context, state) => const pinglo.PingloBackupRestoreScreen(),
        ),
        GoRoute(
          path: '/pinglo/blocked-contacts',
          name: 'pinglo-blocked-contacts',
          builder: (context, state) =>
              const pinglo.PingloBlockedContactsScreen(),
        ),
        GoRoute(
          path: '/pinglo/broadcast-list',
          name: 'pinglo-broadcast-list',
          builder: (context, state) => const pinglo.PingloBroadcastListScreen(),
        ),
        GoRoute(
          path: '/pinglo/business-profile',
          name: 'pinglo-business-profile',
          builder: (context, state) =>
              const pinglo.PingloBusinessProfileScreen(),
        ),
        GoRoute(
          path: '/pinglo/call-history',
          name: 'pinglo-call-history',
          builder: (context, state) => const pinglo.PingloCallHistoryScreen(),
        ),
        GoRoute(
          path: '/pinglo/cart',
          name: 'pinglo-cart',
          builder: (context, state) => const pinglo.PingloCartScreen(),
        ),
        GoRoute(
          path: '/pinglo/catalog',
          name: 'pinglo-catalog',
          builder: (context, state) => const pinglo.PingloCatalogScreen(),
        ),
        GoRoute(
          path: '/pinglo/chats-settings',
          name: 'pinglo-chats-settings',
          builder: (context, state) => const pinglo.PingloChatsSettingsScreen(),
        ),
        GoRoute(
          path: '/pinglo/communities',
          name: 'pinglo-communities',
          builder: (context, state) => const pinglo.PingloCommunitiesScreen(),
        ),
        GoRoute(
          path: '/pinglo/community-chat',
          name: 'pinglo-community-chat',
          builder: (context, state) => const pinglo.PingloCommunityChatScreen(),
        ),

        GoRoute(
          path: '/pinglo/error-banned-account',
          name: 'pinglo-error-banned-account',
          builder: (context, state) =>
              const pinglo.PingloErrorBannedAccountScreen(),
        ),
        GoRoute(
          path: '/pinglo/group-call',
          name: 'pinglo-group-call',
          builder: (context, state) => const pinglo.PingloGroupCallScreen(),
        ),
        GoRoute(
          path: '/pinglo/one-to-one-chat',
          name: 'pinglo-one-to-one-chat',
          builder: (context, state) => const pinglo.PingloOneToOneChatScreen(),
        ),
        GoRoute(
          path: '/pinglo/orders',
          name: 'pinglo-orders',
          builder: (context, state) => const pinglo.PingloOrdersScreen(),
        ),
        GoRoute(
          path: '/pinglo/otp-verification',
          name: 'pinglo-otp-verification',
          builder: (context, state) =>
              const pinglo.PingloOtpVerificationScreen(),
        ),
        GoRoute(
          path: '/pinglo/phone-number-entry',
          name: 'pinglo-phone-number-entry',
          builder: (context, state) =>
              const pinglo.PingloPhoneNumberEntryScreen(),
        ),
        GoRoute(
          path: '/pinglo/photo-capture',
          name: 'pinglo-photo-capture',
          builder: (context, state) => const pinglo.PingloPhotoCaptureScreen(),
        ),
        GoRoute(
          path: '/pinglo/product-detail',
          name: 'pinglo-product-detail',
          builder: (context, state) => const pinglo.PingloProductDetailScreen(),
        ),
        GoRoute(
          path: '/pinglo/profile-setup',
          name: 'pinglo-profile-setup',
          builder: (context, state) => const pinglo.PingloProfileSetupScreen(),
        ),
        GoRoute(
          path: '/pinglo/quick-replies',
          name: 'pinglo-quick-replies',
          builder: (context, state) => const pinglo.PingloQuickRepliesScreen(),
        ),
        GoRoute(
          path: '/pinglo/status-creation',
          name: 'pinglo-status-creation',
          builder: (context, state) =>
              const pinglo.PingloStatusCreationScreen(),
        ),
        GoRoute(
          path: '/pinglo/stickers-gif-picker',
          name: 'pinglo-stickers-gif-picker',
          builder: (context, state) =>
              const pinglo.PingloStickersGifPickerScreen(),
        ),
        GoRoute(
          path: '/pinglo/storage-data',
          name: 'pinglo-storage-data',
          builder: (context, state) => const pinglo.PingloStorageDataScreen(),
        ),
        GoRoute(
          path: '/pinglo/terms-privacy',
          name: 'pinglo-terms-privacy',
          builder: (context, state) => const pinglo.PingloTermsPrivacyScreen(),
        ),
        GoRoute(
          path: '/pinglo/updates-status',
          name: 'pinglo-updates-status',
          builder: (context, state) => const pinglo.PingloUpdatesStatusScreen(),
        ),
        GoRoute(
          path: '/pinglo/verification-otp',
          name: 'pinglo-verification-otp',
          builder: (context, state) =>
              const pinglo.PingloVerificationOtpScreen(),
        ),
        GoRoute(
          path: '/pinglo/video-call',
          name: 'pinglo-video-call',
          builder: (context, state) => const pinglo.PingloVideoCallScreen(),
        ),
        GoRoute(
          path: '/pinglo/video-capture',
          name: 'pinglo-video-capture',
          builder: (context, state) => const pinglo.PingloVideoCaptureScreen(),
        ),
        GoRoute(
          path: '/pinglo/voice-call',
          name: 'pinglo-voice-call',
          builder: (context, state) => const pinglo.PingloVoiceCallScreen(),
        ),
        GoRoute(
          path: '/pinglo/voice-message-player',
          name: 'pinglo-voice-message-player',
          builder: (context, state) =>
              const pinglo.PingloVoiceMessagePlayerScreen(),
        ),
        GoRoute(
          path: '/pinglo/help-support',
          name: 'pinglo-help-support',
          builder: (context, state) => const pinglo.PingloHelpSupportScreen(),
        ),
        GoRoute(
          path: '/pinglo/linked-devices',
          name: 'pinglo-linked-devices',
          builder: (context, state) => const pinglo.PingloLinkedDevicesScreen(),
        ),
        GoRoute(
          path: '/pinglo/linked-devices-management',
          name: 'pinglo-linked-devices-management',
          builder: (context, state) =>
              const pinglo.PingloLinkedDevicesManagementScreen(),
        ),
        GoRoute(
          path: '/pinglo/media-gallery',
          name: 'pinglo-media-gallery',
          builder: (context, state) => const pinglo.PingloMediaGalleryScreen(),
        ),
        GoRoute(
          path: '/pinglo/message-info',
          name: 'pinglo-message-info',
          builder: (context, state) => const pinglo.PingloMessageInfoScreen(),
        ),
        GoRoute(
          path: '/pinglo/message-requests',
          name: 'pinglo-message-requests',
          builder: (context, state) =>
              const pinglo.PingloMessageRequestsScreen(),
        ),
        GoRoute(
          path: '/prolink/home',
          name: 'prolink-home',
          builder: (context, state) => const prolink.ProLinkHomeScreen(),
        ),
        GoRoute(
          path: '/questora/home',
          name: 'questora-home',
          builder: (context, state) => const questora.QuestoraHomeScreen(),
        ),
        GoRoute(
          path: questora_routes.AppRoutes.askQuestion,
          name: 'questora-ask-question',
          builder: (context, state) =>
              const questora.QuestoraComposeQuestionScreen(),
        ),
        GoRoute(
          path: questora_routes.AppRoutes.notifications,
          name: 'questora-notifications',
          builder: (context, state) =>
              const questora.QuestoraNotificationsScreen(),
        ),
        GoRoute(
          path: questora_routes.AppRoutes.messages,
          name: 'questora-messages',
          builder: (context, state) => const questora.QuestoraMessagesScreen(),
        ),
        GoRoute(
          path: questora_routes.AppRoutes.login,
          name: 'questora-login',
          builder: (context, state) => const questora.QuestoraLoginScreen(),
        ),
        GoRoute(
          path: questora_routes.AppRoutes.register,
          name: 'questora-signup',
          builder: (context, state) => const questora.QuestoraSignupScreen(),
        ),
        GoRoute(
          path: '/questora/account-settings',
          name: 'questora-account-settings',
          builder: (context, state) =>
              const questora.QuestoraAccountSettingsScreen(),
        ),
        GoRoute(
          path: '/questora/ads-dashboard',
          name: 'questora-ads-dashboard',
          builder: (context, state) =>
              const questora.QuestoraAdsDashboardScreen(),
        ),
        GoRoute(
          path: '/questora/analytics',
          name: 'questora-analytics',
          builder: (context, state) => const questora.QuestoraAnalyticsScreen(),
        ),
        GoRoute(
          path: '/questora/blogs',
          name: 'questora-blogs',
          builder: (context, state) => const questora.QuestoraBlogsScreen(),
        ),
        GoRoute(
          path: questora_routes.AppRoutes.bookmarks,
          name: 'questora-bookmarks',
          builder: (context, state) => const questora.QuestoraBookmarksScreen(),
        ),
        GoRoute(
          path: '/questora/communities',
          name: 'questora-communities',
          builder: (context, state) =>
              const questora.QuestoraCommunitiesScreen(),
        ),
        GoRoute(
          path: '/questora/companies-directory',
          name: 'questora-companies-directory',
          builder: (context, state) =>
              const questora.QuestoraCompaniesDirectoryScreen(),
        ),
        GoRoute(
          path: '/questora/content-preferences',
          name: 'questora-content-preferences',
          builder: (context, state) =>
              const questora.QuestoraContentPreferencesScreen(),
        ),
        GoRoute(
          path: '/questora/create-post',
          name: 'questora-create-post',
          builder: (context, state) =>
              const questora.QuestoraCreatePostScreen(),
        ),
        GoRoute(
          path: '/questora/error-suspended',
          name: 'questora-error-suspended',
          builder: (context, state) =>
              const questora.QuestoraErrorSuspendedScreen(),
        ),
        GoRoute(
          path: questora_routes.AppRoutes.content,
          name: 'questora-explore',
          builder: (context, state) => const questora.QuestoraExploreScreen(),
        ),
        GoRoute(
          path: questora_routes.AppRoutes.following,
          name: 'questora-following',
          builder: (context, state) => const questora.QuestoraFollowingScreen(),
        ),
        GoRoute(
          path: '/questora/hashtag-page',
          name: 'questora-hashtag-page',
          builder: (context, state) =>
              const questora.QuestoraHashtagPageScreen(),
        ),
        GoRoute(
          path: '/questora/help-support',
          name: 'questora-help-support',
          builder: (context, state) =>
              const questora.QuestoraHelpSupportScreen(),
        ),
        GoRoute(
          path: '/questora/jobs-discovery',
          name: 'questora-jobs-discovery',
          builder: (context, state) =>
              const questora.QuestoraJobsDiscoveryScreen(),
        ),
        GoRoute(
          path: '/questora/language-settings',
          name: 'questora-language-settings',
          builder: (context, state) =>
              const questora.QuestoraLanguageSettingsScreen(),
        ),
        GoRoute(
          path: '/questora/lists',
          name: 'questora-lists',
          builder: (context, state) => const questora.QuestoraListsScreen(),
        ),
        GoRoute(
          path: '/questora/media-viewer',
          name: 'questora-media-viewer',
          builder: (context, state) =>
              const questora.QuestoraMediaViewerScreen(),
        ),
        GoRoute(
          path: '/questora/message-requests',
          name: 'questora-message-requests',
          builder: (context, state) =>
              const questora.QuestoraMessageRequestsScreen(),
        ),
        GoRoute(
          path: '/questora/moderation',
          name: 'questora-moderation',
          builder: (context, state) =>
              const questora.QuestoraModerationScreen(),
        ),
        GoRoute(
          path: '/questora/moderator-dashboard',
          name: 'questora-moderator-dashboard',
          builder: (context, state) =>
              const questora.QuestoraModeratorDashboardScreen(),
        ),
        GoRoute(
          path: '/questora/monetization',
          name: 'questora-monetization',
          builder: (context, state) =>
              const questora.QuestoraMonetizationScreen(),
        ),
        GoRoute(
          path: '/questora/more-menu',
          name: 'questora-more-menu',
          builder: (context, state) => const questora.QuestoraMoreMenuScreen(),
        ),
        GoRoute(
          path: '/questora/newsletter-management',
          name: 'questora-newsletter-management',
          builder: (context, state) =>
              const questora.QuestoraNewsletterManagementScreen(),
        ),
        GoRoute(
          path: '/questora/newsletter-view',
          name: 'questora-newsletter-view',
          builder: (context, state) =>
              const questora.QuestoraNewsletterViewScreen(),
        ),
        GoRoute(
          path: '/questora/notification-settings',
          name: 'questora-notification-settings',
          builder: (context, state) =>
              const questora.QuestoraNotificationSettingsScreen(),
        ),
        GoRoute(
          path: '/questora/password-reset',
          name: 'questora-password-reset',
          builder: (context, state) =>
              const questora.QuestoraPasswordResetScreen(),
        ),
        GoRoute(
          path: '/questora/people-directory',
          name: 'questora-people-directory',
          builder: (context, state) =>
              const questora.QuestoraPeopleDirectoryScreen(),
        ),
        GoRoute(
          path: '/questora/people',
          name: 'questora-people',
          builder: (context, state) => const questora.QuestoraPeopleScreen(),
        ),
        GoRoute(
          path: '/questora/poll-view',
          name: 'questora-poll-view',
          builder: (context, state) => const questora.QuestoraPollViewScreen(),
        ),
        GoRoute(
          path: '/questora/privacy-settings',
          name: 'questora-privacy-settings',
          builder: (context, state) =>
              const questora.QuestoraPrivacySettingsScreen(),
        ),
        GoRoute(
          path: '/questora/reactions-comments-view',
          name: 'questora-reactions-comments-view',
          builder: (context, state) =>
              const questora.QuestoraReactionsCommentsViewScreen(),
        ),
        GoRoute(
          path: '/questora/saved-questions',
          name: 'questora-saved-questions',
          builder: (context, state) =>
              const questora.QuestoraSavedQuestionsScreen(),
        ),
        GoRoute(
          path: '/questora/search-filters',
          name: 'questora-search-filters',
          builder: (context, state) =>
              const questora.QuestoraSearchFiltersScreen(),
        ),
        GoRoute(
          path: '/questora/security-settings',
          name: 'questora-security-settings',
          builder: (context, state) =>
              const questora.QuestoraSecuritySettingsScreen(),
        ),
        GoRoute(
          path: '/questora/spaces',
          name: 'questora-spaces',
          builder: (context, state) => const questora.QuestoraSpacesScreen(),
        ),
        GoRoute(
          path: '/questora/topic-skill-page',
          name: 'questora-topic-skill-page',
          builder: (context, state) =>
              const questora.QuestoraTopicSkillPageScreen(),
        ),
        GoRoute(
          path: '/questora/trending',
          name: 'questora-trending',
          builder: (context, state) => const questora.QuestoraTrendingScreen(),
        ),
        GoRoute(
          path: '/questora/user-moderation',
          name: 'questora-user-moderation',
          builder: (context, state) =>
              const questora.QuestoraUserModerationScreen(),
        ),
        GoRoute(
          path: '/nexmart/home',
          name: 'nexmart-home',
          builder: (context, state) => const nexmart.NexMartHomeScreen(),
        ),
        GoRoute(
          path: '/streamsphere/home',
          name: 'streamsphere-home',
          builder: (context, state) =>
              const streamsphere.StreamSphereHomeScreen(),
        ),
      ],
    );
  }

  // Helper method to get QuickCast routes
  static List<RouteBase> _getQuickCastRoutes() {
    // Extract routes from the QuickCast router
    // Since we can't access routes directly, we'll return the individual routes
    // by recreating them as a list
    return [
      GoRoute(
        path: '/quickcast/home',
        name: 'home',
        builder: (context, state) => const QuickCastHomeScreen(),
      ),
      GoRoute(
        path: '/quickcast/profile',
        name: 'profile',
        builder: (context, state) => const QuickCastProfileOwnScreen(),
      ),
      GoRoute(
        path: '/quickcast/tweet-detail',
        name: 'tweet-detail',
        builder: (context, state) => const QuickCastTweetDetailScreen(),
      ),
      GoRoute(
        path: '/quickcast/create-tweet',
        name: 'create-tweet',
        builder: (context, state) => const QuickCastComposeTweetScreen(),
      ),
      GoRoute(
        path: '/quickcast/explore',
        name: 'explore',
        builder: (context, state) => const QuickCastExploreScreen(),
      ),
      GoRoute(
        path: '/quickcast/notifications',
        name: 'notifications',
        builder: (context, state) => const QuickCastNotificationsScreen(),
      ),
      GoRoute(
        path: '/quickcast/messages',
        name: 'messages',
        builder: (context, state) => const QuickCastMessagesScreen(),
      ),
      GoRoute(
        path: '/quickcast/bookmarks',
        name: 'bookmarks',
        builder: (context, state) => const QuickCastBookmarksScreen(),
      ),
      GoRoute(
        path: '/quickcast/login',
        name: 'login',
        builder: (context, state) => const QuickCastLoginScreen(),
      ),
      GoRoute(
        path: '/quickcast/register',
        name: 'register',
        builder: (context, state) => const QuickCastSignupScreen(),
      ),
      GoRoute(
        path: '/quickcast/media',
        name: 'media',
        builder: (context, state) => const QuickCastMediaViewerScreen(),
      ),
      GoRoute(
        path: '/quickcast/lists',
        name: 'lists',
        builder: (context, state) => const QuickCastListsScreen(),
      ),
      GoRoute(
        path: '/quickcast/topics',
        name: 'topics',
        builder: (context, state) => const QuickCastTopicScreen(),
      ),
    ];
  }
}
