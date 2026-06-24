const { BlogAPIPublisher } = require('/Users/Shared/clawd/newsletter/scripts/content/blog-api-publisher.js');

async function test() {
  try {
    console.log('Starting linkedgraphix blog publish test...');

    const publisher = new BlogAPIPublisher('linkedgraphix');
    console.log('Publisher created successfully');

    const result = await publisher.publish(
      '/Users/Shared/clawd/newsletter/brands/linkedgraphix/content/03-production/blog/linkedin-growth-research/03-final.md',
      { status: 'published' }
    );

    console.log('\n✅ Success!');
    console.log('Result:', result);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    if (error.message.includes('Missing Blog API configuration')) {
      console.log('\n🔑 Please set BLOG_API_KEY_LINKEDGRAPHIX in .env file');
    }
  }
}

test();
