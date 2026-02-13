import { loadSelectors, findMissingSelectors } from '../playwright/utils/selectors';

const selectors = loadSelectors();
let ok = true;

const baseRequired: Record<string, string[]> = {
  login: ['username', 'password', 'submit', 'logged_in_indicator'],
  post: ['create_post_button', 'title_input', 'body_input', 'submit_button'],
  comment: ['comment_box', 'submit_button'],
  moderation: ['automod_textarea', 'automod_save_button']
};

if (process.argv.includes('--include-rules')) {
  baseRequired.moderation_rules = [
    'add_rule_button',
    'rule_title_input',
    'rule_description_input',
    'rule_save_button'
  ];
}

if (process.argv.includes('--include-create')) {
  baseRequired.subreddit_create = ['name_input', 'submit_button'];
}

const missing = findMissingSelectors(selectors, baseRequired);

for (const key of missing) {
  console.error(`Missing selector: ${key}`);
  ok = false;
}

if (!ok) process.exit(1);
console.log('Selectors OK');
