// The five downloads in Japanese. Slugs, pictures, dates and the gate come from leadMagnets.ts; only the words
// and the links are here. The files are in public/downloads/jp/. Rules: see leadMagnets.ts.
import { magnetsInLanguage } from './leadMagnets';

export const LEAD_MAGNETS_JP = magnetsInLanguage('jp', '2026-12-27', {
  'form-to-crm-handoff-audit': {
    title: 'フォームからCRMまでの点検',
    inShort: '15項目のチェックリストと、テスト送信用のシートです。サイトからの問い合わせが、流入元、担当者、返信期限とともにCRMに届いているかを確認できます。フォームひとつなら半日で終わります。',
    files: [
      ['チェックリスト', '15項目、停止ルール、判定、シートの列 (Markdown)'],
      ['テスト送信用シート', 'テストごとに一行、架空の例つき (CSV)'],
    ],
    offer: {
      heading: '一週間の点検',
      body: '代わりに点検することもできます。五営業日で、サイトの全フォームをCRMまでテストし、問題を重要度順に並べ、担当者の割り当てルールを文書にします。範囲は固定、閲覧権限のみで行います。',
    },
    cta: { heading: '一週間で貴社のシステムを点検しましょうか？', button: '通話を予約' },
    meta: {
      title: 'フォームからCRMまでの点検: 15項目のチェックリスト',
      description: '15項目のチェックリストとテスト用シートです。サイトのフォーム送信が、流入元、担当者、返信期限とともにCRMに届くかを確認できます。',
    },
    kind: 'チェックリスト',
    points: ['7. 文書にした割り当てルールで、担当者が決まる。', '8. どのルールにも合わないものは、予備の担当者が受け取る。', '12. 二回目の送信は、すでにある人物や会社に結び付く。'],
    related: [
      { kind: 'Case', title: 'フォームからCRMへの引き継ぎ', href: '/jp/work/form-to-crm-handoff/' },
      { kind: 'Problem', title: '初回の電話後、返事が来ない', href: '/jp/solutions/leads-go-cold/' },
      { kind: 'Article', title: 'あなたのCRMは高価なアドレス帳です', href: '/jp/insights/b2b-crm-revenue-operations-system-guide/' },
    ],
  },
  'review-gate-for-ai-crm-writes': {
    title: 'CRMに書き込むAIの承認ルール',
    inShort: '十のルール、書き込み提案のスキーマ、評価用プロンプトのセットです。人が特定の版を承認するまで、AIはCRMを変更できません。リードや商談の変更を準備するエージェントのために作りました。',
    files: [
      ['ルールとテスト計画', '十のルール、書き込み時の確認、段階別のテスト (Markdown)'],
      ['書き込み提案のスキーマ', 'JSON Schema、draft 2020-12、説明文は日本語'],
      ['提案の例', '架空の問い合わせに対する有効な提案'],
      ['評価用プロンプト', '提案を元の文章と照合します'],
    ],
    offer: {
      heading: '一週間の点検',
      body: 'AIがCRMの変更を準備する工程はありますか？五営業日で、書き込み口、根拠、承認をあいまいな入力でテストし、問題点を重要度順の一覧にしてお渡しします。範囲は固定、閲覧権限のみで行います。',
    },
    cta: { heading: '一週間でAIの工程を点検しましょうか？', button: '通話を予約' },
    meta: {
      title: 'CRMに書き込むAIの承認ルール',
      description: '十のルール、書き込み提案のスキーマ、評価用プロンプト。AIの下書きとCRMの変更の間に、必ず人が入ります。',
    },
    kind: 'スキーマとルール',
    points: ['2. 書き込み口はひとつだけにする。', '4. すべての値に根拠を付ける。', '8. 承認は、ひとつの版とひとつの操作に限る。'],
    related: [
      { kind: 'Article', title: 'Claude Duetの本当の製品は「承認の境界線」', href: '/jp/insights/claude-duet-consent-boundary/' },
      { kind: 'Problem', title: 'ゼロからやり直さずにCRMを直す', href: '/jp/solutions/crm-is-a-mess/' },
      { kind: 'Article', title: 'AI導入はプロンプトよりCRMから始めるほうがうまくいく', href: '/jp/insights/crm-first-ai-adoption/' },
    ],
  },
  'ai-search-visibility-test-set': {
    title: 'AI検索での見え方テスト',
    inShort: '購入者が尋ねる30の質問をまとめたシートと、数え方の説明です。AIの回答がサイトの正しいページを引用しているか、それが訪問につながっているかがわかります。毎月くり返し、変更は一度にひとつだけにします。',
    files: [
      ['方法', '質問のグループ、定義、数え方、訪問 (Markdown)'],
      ['30の質問シート', 'テンプレートと架空の例 (CSV)'],
      ['月ごとの記録', '実行ごとに一行 (CSV)'],
      ['月次集計', '検索エンジンと月ごとに一行 (CSV)'],
    ],
    cta: { heading: '貴社のページでこのテストを行いましょうか？', button: '通話を予約' },
    meta: {
      title: 'AI検索での見え方: 30の質問によるテスト',
      description: '30の質問シート、数え方、月ごとの記録のセットです。AIの回答がサイトの正しいページを引用しているかを確認できます。',
    },
    kind: 'テストセット',
    points: ['言及', '正しい引用', '正しい回答'],
    related: [
      { kind: 'Article', title: 'AIエージェントが顧客になりつつある', href: '/jp/insights/agentic-visibility-ai-agents-as-customers/' },
      { kind: 'Service', title: 'パイプラインまで追えるマーケティング', href: '/jp/marketing/' },
      { kind: 'Problem', title: '誰も数字を信用していない', href: '/jp/solutions/nobody-trusts-the-number/' },
    ],
  },
  'wordpress-migration-checklist': {
    title: 'WordPress移行チェックリスト',
    inShort: '20項目のチェックリストと転送設定のテンプレートです。検索流入、コンテンツ、同意情報を失わずに会社サイトをWordPressから移せます。ドメイン切り替えの数週間前に始め、前日にもう一度確認します。',
    files: [
      ['チェックリスト', '20項目、停止ルール、転送表の列 (Markdown)'],
      ['転送テンプレート', '旧URLごとに一行、架空の例つき (CSV)'],
    ],
    cta: { heading: 'サイトの移行を予定していますか？転送設定を確認しましょうか？', button: '通話を予約' },
    meta: {
      title: 'WordPressからの移行: チェックリストと転送表',
      description: '20項目のチェックリストと転送テンプレートです。検索流入、コンテンツ、同意情報を失わずに、会社サイトをWordPressから移せます。',
    },
    kind: 'チェックリスト',
    points: ['1. すべての旧URLがひとつの一覧にある。', '3. すべてのURLに決定がある。', '6. どの転送も、一回で有効なページに着く。'],
    related: [
      { kind: 'Case', title: 'Webサイトの移行', href: '/jp/work/website-migration/' },
      { kind: 'Article', title: 'WordPressからAstroへ、チーム用エディターつき', href: '/jp/insights/wordpress-to-astro-workers-visual-editor/' },
      { kind: 'Article', title: 'パイプラインを失わずにB2Bサイトを刷新する', href: '/jp/insights/enterprise-website-replatform-without-losing-pipeline/' },
    ],
  },
  'saas-tool-cost-ledger': {
    title: 'SaaSツール費用の台帳',
    inShort: '有料ツールを月一行にまとめ、月に一度、会計の記録と照合するシートです。毎月の合計、そのうち見積もりの割合、誰も説明できない行がわかります。',
    files: [
      ['ブック', '数式入りの五つのシート、架空の行 (Excel。Google SheetsとNumbersでも開けます)'],
      ['ガイド', '七つのルール、列、毎月の手順 (Markdown)'],
      ['記入例', '同じ行に、計算済みの月額を入れたもの (CSV)'],
    ],
    cta: { heading: 'ツールの費用と、やめられるツールを知りたいですか？', button: '通話を予約' },
    meta: {
      title: 'SaaSツールの費用管理: 毎月使える表計算テンプレート',
      description: '各ツールを月一行にまとめ、会計の記録と照合する表計算テンプレートです。合計のうち見積もりがどれだけあるかもわかります。',
    },
    kind: '表計算テンプレート',
    points: ['1. ツールごとに一行。無料のものも入れる。', '3. どのくらい確かな金額かを書く。', '4. 会計の記録で台帳を上書きしない。'],
    related: [
      { kind: 'Case', title: 'ツール費用表とグロースダッシュボード', href: '/jp/work/tool-cost-ledger/' },
      { kind: 'Article', title: 'SaaSツールに本当はいくらかかっているか', href: '/jp/insights/saas-tool-costs-ledger-growth-dashboard/' },
      { kind: 'Problem', title: '誰も数字を信用していない', href: '/jp/solutions/nobody-trusts-the-number/' },
    ],
  },
});
