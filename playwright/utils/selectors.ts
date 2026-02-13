import { readJson } from './config';
import path from 'node:path';

export type Selectors = {
  login: {
    username: string;
    password: string;
    submit: string;
    logged_in_indicator: string;
  };
  post: {
    create_post_button: string;
    title_input: string;
    body_input: string;
    submit_button: string;
    switch_to_markdown_button?: string;
  };
  comment: {
    comment_box: string;
    submit_button: string;
  };
  moderation: {
    automod_textarea: string;
    automod_save_button: string;
  };
  moderation_rules?: {
    add_rule_button: string;
    rule_title_input: string;
    rule_description_input: string;
    rule_save_button: string;
  };
  subreddit_create?: {
    name_input: string;
    title_input?: string;
    description_input?: string;
    submit_button: string;
  };
};

export function loadSelectors(rootDir = process.cwd()): Selectors {
  const filePath = path.join(rootDir, 'config', 'selectors.json');
  return readJson<Selectors>(filePath, {
    login: { username: '', password: '', submit: '', logged_in_indicator: '' },
    post: { create_post_button: '', title_input: '', body_input: '', submit_button: '' },
    comment: { comment_box: '', submit_button: '' },
    moderation: { automod_textarea: '', automod_save_button: '' },
    moderation_rules: {
      add_rule_button: '',
      rule_title_input: '',
      rule_description_input: '',
      rule_save_button: ''
    },
    subreddit_create: { name_input: '', title_input: '', description_input: '', submit_button: '' }
  });
}

export function findMissingSelectors(
  selectors: Selectors,
  required: Record<string, string[]>
): string[] {
  const missing: string[] = [];
  for (const [section, keys] of Object.entries(required)) {
    const obj = (selectors as any)[section] || {};
    for (const key of keys) {
      if (!obj[key]) missing.push(`${section}.${key}`);
    }
  }
  return missing;
}
