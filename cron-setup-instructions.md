# Email Queue Cron Setup

## Goal
Backup processing for email queue in case shutdown hook fails

## cron-job.org setup
1. Visit https://cron-job.org/en/
2. Register/login with your account  
3. Click "Create Cronjob"
4. Fill in:
   - Job name: AIJ Email Queue Processor
   - URL: https://ai.withjai.com/wp-json/aij/v1/process-email-queue
   - Schedule: */5 * * * * (every 5 minutes)
   - Content type: JSON
   - Method: GET
   - Timeout: 30 seconds
   - Retries: 3

## Alternative: UptimeRobot
If cron-job.org has issues, use UptimeRobot monitoring:
1. https://uptimerobot.com/
2. Create new monitor
3. Select "HTTP(s)" type
4. URL: https://ai.withjai.com/wp-json/aij/v1/process-email-queue  
5. Check "Monitor every 5 minutes"
6. Set "Alert contacts" if needed

## Verification
After setup, test manually:
```bash
curl -X GET "https://ai.withjai.com/wp-json/aij/v1/process-email-queue"
```
Should return empty array or processed emails

## Queue Endpoint Details
- **URL**: `/wp-json/aij/v1/process-email-queue`
- **Method**: GET
- **Function**: Processes due emails from `wp_aij_email_queue` table
- **Frequency**: Every 5 minutes (backup to shutdown hook)
- **Status**: Active and ready