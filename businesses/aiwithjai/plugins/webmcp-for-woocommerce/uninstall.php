<?php
if (!defined('WP_UNINSTALL_PLUGIN')) exit;

delete_option('webmcp_wc_tool_prefix');
delete_option('webmcp_wc_enable_abilities');
delete_option('webmcp_wc_enable_webmcp');
delete_option('webmcp_wc_require_login');
