-- GitHub Agent 数据库设计

-- 用户表（GitHub OAuth 登录）
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  github_uid BIGINT UNIQUE NOT NULL,
  login TEXT NOT NULL,
  avatar_url TEXT,
  email TEXT,
  access_token TEXT,           -- GitHub OAuth token（加密存储）
  interests TEXT[],             -- AI 推断的兴趣标签
  top_languages TEXT[],         -- 常用语言
  starred_count INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 项目缓存表（避免重复调用 GitHub API）
CREATE TABLE repos (
  id SERIAL PRIMARY KEY,
  full_name TEXT UNIQUE NOT NULL,
  owner TEXT NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  html_url TEXT NOT NULL,
  stargazers_count INT DEFAULT 0,
  forks_count INT DEFAULT 0,
  open_issues_count INT DEFAULT 0,
  language TEXT,
  topics TEXT[],
  license TEXT,
  updated_at_repo TIMESTAMPTZ,
  created_at_repo TIMESTAMPTZ,
  pushed_at TIMESTAMPTZ,
  archived BOOLEAN DEFAULT false,
  is_new BOOLEAN DEFAULT false,
  -- AI 生成字段
  ai_summary TEXT,
  ai_summary_json JSONB,
  why_trending TEXT,
  safety_score INT,
  safety_report JSONB,
  -- 元数据
  fetched_at TIMESTAMPTZ DEFAULT now(),
  ai_generated_at TIMESTAMPTZ
);

-- 索引加速搜索
CREATE INDEX idx_repos_language ON repos(language);
CREATE INDEX idx_repos_stars ON repos(stargazers_count DESC);
CREATE INDEX idx_repos_topics ON repos USING GIN(topics);
CREATE INDEX idx_repos_full_name ON repos(full_name);

-- 用户行为表
CREATE TABLE user_actions (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  repo_full_name TEXT NOT NULL,
  action_type TEXT NOT NULL CHECK (action_type IN ('star', 'watch', 'inbox', 'view', 'clone')),
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX idx_actions_user ON user_actions(user_id, action_type);

-- 用户关注列表
CREATE TABLE watching (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  repo_full_name TEXT NOT NULL,
  reason TEXT,
  last_checked_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, repo_full_name)
);

-- Trending 快照（每天存一份，用于历史趋势）
CREATE TABLE trending_snapshots (
  id SERIAL PRIMARY KEY,
  date DATE NOT NULL,
  language TEXT,
  topic TEXT,
  repos JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 推送记录
CREATE TABLE notifications (
  id SERIAL PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  type TEXT NOT NULL CHECK (type IN ('weekly_digest', 'repo_update', 'recommendation')),
  title TEXT NOT NULL,
  body TEXT,
  data JSONB,
  sent_at TIMESTAMPTZ DEFAULT now(),
  read_at TIMESTAMPTZ
);

-- RLS 策略（用户只能读自己的数据）
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE watching ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own data" ON users FOR SELECT USING (id = auth.uid());
CREATE POLICY "Users can read own actions" ON user_actions FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can insert own actions" ON user_actions FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can read own watching" ON watching FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can manage own watching" ON watching FOR ALL USING (user_id = auth.uid());
CREATE POLICY "Users can read own notifications" ON notifications FOR SELECT USING (user_id = auth.uid());

-- 公开表（不需要登录即可访问）
ALTER TABLE repos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can read repos" ON repos FOR SELECT USING (true);
