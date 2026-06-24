#!/usr/bin/env node

import { execSync } from 'child_process';
import { writeFileSync, readFileSync, mkdirSync, existsSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = '/Users/clawdbot/clawd';

function loadConfig(configPath) {
    const yaml = readFileSync(configPath, 'utf8');
    const config = {};
    const searches = [];
    let currentSearch = null;

    for (const line of yaml.split('\n')) {
        const trimmed = line.trim();
        if (trimmed.startsWith('#') || !trimmed) continue;

        const kvMatch = trimmed.match(/^(\w+):\s*(.+)$/);
        if (kvMatch && !line.startsWith('  - ') && !line.startsWith('    ')) {
            config[kvMatch[1]] = kvMatch[2];
            continue;
        }

        const searchStart = trimmed.match(/^- query:\s*"(.+)"$/);
        if (searchStart) {
            if (currentSearch) searches.push(currentSearch);
            currentSearch = { query: searchStart[1], pain_category: '' };
            continue;
        }

        if (currentSearch) {
            const painMatch = trimmed.match(/^pain_category:\s*"?(.+?)"?\s*$/);
            if (painMatch) {
                currentSearch.pain_category = painMatch[1];
                continue;
            }
        }
    }
    if (currentSearch) searches.push(currentSearch);
    config.searches = searches;
    return config;
}

function loadProcessed(processedPath) {
    if (!existsSync(processedPath)) return [];
    try { return JSON.parse(readFileSync(processedPath, 'utf8')); }
    catch { return []; }
}

function saveProcessed(processedPath, entries) {
    mkdirSync(dirname(processedPath), { recursive: true });
    const all = loadProcessed(processedPath);
    all.push(...entries);
    writeFileSync(processedPath, JSON.stringify(all, null, 2));
}

function run(cmd, timeout = 30000) {
    try { return execSync(cmd, { encoding: 'utf8', timeout }); }
    catch { return ''; }
}

function searchYouTube(query, maxResults = 3) {
    const output = run(`yt-dlp --flat-playlist --print "%(id)s|%(title)s|%(channel)s|%(duration)s" "ytsearch${maxResults}:${query}" 2>/dev/null`);
    return output.trim().split('\n').filter(Boolean).map(line => {
        const parts = line.split('|');
        if (parts.length < 4) return null;
        const id = parts[0];
        const duration = parseFloat(parts[parts.length - 1]) || 0;
        const channel = parts[parts.length - 2];
        const title = parts.slice(1, -2).join('|');
        return { id, title, channel, duration };
    }).filter(Boolean);
}

function batchMetadata(videoIds) {
    const results = new Map();
    const urls = videoIds.map(id => `https://www.youtube.com/watch?v=${id}`);

    for (const url of urls) {
        const output = run(`yt-dlp -j "${url}" 2>/dev/null`, 20000);
        if (!output.trim()) continue;
        try {
            const data = JSON.parse(output.trim().split('\n')[0]);
            results.set(data.id, {
                upload_date: data.upload_date || '',
                duration: data.duration || 0,
                channel_follower_count: data.channel_follower_count || 0,
                view_count: data.view_count || 0,
                description: (data.description || '').slice(0, 500),
                webpage_url: data.webpage_url || url,
                channel: data.channel || data.uploader || '',
            });
        } catch {}
    }
    return results;
}

function main() {
    const args = process.argv.slice(2);
    const configPath = args[0] || join(ROOT, 'businesses/aiwithjai/brand/podcast-radar.yaml');
    const config = loadConfig(configPath);

    const maxAgeDays = config.max_episode_age_days || 45;
    const minDuration = config.min_duration_seconds || 600;
    const maxEpisodes = config.max_episodes_per_run || 2;
    const minSubs = config.min_channel_subscribers || 5000;

    const processedPath = join(ROOT, config.processed_file || 'businesses/aiwithjai/research/podcast-radar/processed.json');
    const processed = loadProcessed(processedPath);
    const processedIds = new Set(processed.map(p => p.video_id));

    const cutoffStr = new Date(Date.now() - maxAgeDays * 86400000).toISOString().slice(0, 10).replace(/-/g, '');

    console.log(`=== Podcast Radar: ${config.brand || 'unknown'} ===`);
    console.log(`Queries: ${config.searches.length} | Max age: ${maxAgeDays}d | Min subs: ${minSubs} | Already processed: ${processedIds.size}\n`);

    const allSearchResults = [];
    for (const search of config.searches) {
        console.log(`Search: "${search.query}"`);
        const results = searchYouTube(search.query);
        for (const r of results) {
            if (!processedIds.has(r.id) && r.duration >= minDuration) {
                r.pain_category = search.pain_category;
                r.search_query = search.query;
                allSearchResults.push(r);
                console.log(`  Found: ${r.id} "${r.title}" (${Math.round(r.duration / 60)}min)`);
            } else {
                console.log(`  Skip: ${r.id} (processed=${processedIds.has(r.id)}, dur=${r.duration}s)`);
            }
        }
    }

    if (allSearchResults.length === 0) {
        console.log('\nNo new candidates found.');
        writeOutput(config, [], processedPath);
        return;
    }

    const uniqueIds = [...new Set(allSearchResults.map(r => r.id))];
    console.log(`\nFetching metadata for ${uniqueIds.length} unique videos...`);
    const metaMap = batchMetadata(uniqueIds);
    console.log(`Got metadata for ${metaMap.size} videos.\n`);

    const candidates = [];
    for (const r of allSearchResults) {
        const meta = metaMap.get(r.id);
        if (!meta) { console.log(`Skip ${r.id}: no metadata`); continue; }

        if (meta.upload_date && meta.upload_date < cutoffStr) {
            console.log(`Skip ${r.id}: too old (${meta.upload_date})`);
            continue;
        }
        if (meta.channel_follower_count < minSubs) {
            console.log(`Skip ${r.id}: channel too small (${meta.channel_follower_count} subs)`);
            continue;
        }

        candidates.push({
            video_id: r.id,
            title: r.title,
            channel: meta.channel || r.channel,
            duration: r.duration,
            upload_date: meta.upload_date,
            view_count: meta.view_count,
            channel_subscribers: meta.channel_follower_count,
            url: meta.webpage_url,
            description: meta.description,
            pain_category: r.pain_category,
            search_query: r.search_query,
        });
        console.log(`MATCH: "${r.title}" (${meta.channel}, ${meta.channel_follower_count} subs, ${meta.view_count} views)`);
    }

    candidates.sort((a, b) => (b.view_count || 0) - (a.view_count || 0));
    const selected = candidates.slice(0, maxEpisodes);

    console.log(`\n=== ${candidates.length} candidates → selecting top ${maxEpisodes} ===`);
    for (const ep of selected) {
        console.log(`\n>> "${ep.title}"`);
        console.log(`   URL: ${ep.url}`);
        console.log(`   ${ep.channel} | ${Math.round(ep.duration / 60)}min | ${ep.view_count} views`);
        console.log(`   Pain: ${ep.pain_category} | Query: "${ep.search_query}"`);
    }

    writeOutput(config, selected, processedPath);
}

function writeOutput(config, selected, processedPath) {
    const output = {
        timestamp: new Date().toISOString(),
        brand: config.brand,
        landing_page: config.landing_page,
        tenant: config.tenant,
        episode_count: selected.length,
        episodes: selected,
    };

    const outPath = join(ROOT, config.output_dir || 'businesses/aiwithjai/research/podcast-radar', `radar-${new Date().toISOString().slice(0, 10)}.json`);
    mkdirSync(dirname(outPath), { recursive: true });
    writeFileSync(outPath, JSON.stringify(output, null, 2));

    if (selected.length > 0) {
        saveProcessed(processedPath, selected.map(ep => ({
            video_id: ep.video_id,
            title: ep.title,
            processed_at: new Date().toISOString(),
        })));
    }

    console.log(`\nOutput: ${outPath}`);
    if (selected.length > 0) {
        console.log(`\nReady for pipeline. Run podcast-to-landing-page for each episode.`);
        console.log(`Kanban stamp command:`);
        console.log(`  bun workspace/kimaki-kanban/src/cli.mjs stamp blog-social-campaign --var topic="<episode topic>" --var tenant=${config.tenant}`);
    }
}

main();
