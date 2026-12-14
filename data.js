/* =========================================================
   履修ナビ データ（期末発表用プロトタイプ）
   2025年度入学者の卒業要件（128単位）をモデル化。
   必修・選択必修・選択の科目名／単位数／配当年次は
   学生便覧「授業科目一覧」（2025年度以降入学者）の実データ。
   曜日・時限は「授業時間割表」が別途必要なため扱わない。
   ========================================================= */

const DATA = {
  university: "〇〇大学",
  faculty: "経営学部 経営学科",
  cohort: "2025年度入学",
  studentLabel: "2年生・後期終了時点",
  categories: [
    { id: "basic", name: "基礎科目・現代社会", required: 20, color: "#6366f1" },
    { id: "keiei", name: "職業専門・経営", required: 18, color: "#0ea5e9" },
    { id: "ict", name: "職業専門・ICT", required: 16, color: "#10b981" },
    { id: "ryoiki", name: "職業専門・領域共通", required: 32, color: "#f59e0b" },
    { id: "sentaku", name: "職業専門・選択", required: 16, color: "#8b5cf6", note: "選択必修の超過分・他区分の科目でも充当できます" },
    { id: "kokusai", name: "展開・国際", required: 20, color: "#ec4899" },
    { id: "sogo", name: "総合（卒業研究）", required: 6, color: "#64748b" },
  ],
  groups: [
    { id: "◆", name: "現代社会理解", category: "basic", required: 4, rule: "4科目から2科目" },
    { id: "▲", name: "経営", category: "keiei", required: 10, rule: "16科目から5科目" },
    { id: "■", name: "ICT", category: "ict", required: 8, rule: "30科目から4科目" },
    { id: "□", name: "プログラミング応用実習", category: "ict", required: 2, rule: "3科目から1科目" },
    { id: "◎", name: "国際コミュニケーション", category: "kokusai", required: 4, rule: "7科目から2科目" },
    { id: "★", name: "多文化・国際化社会理解", category: "kokusai", required: 6, rule: "6科目から3科目" },
    { id: "☆", name: "多文化・国際化社会理解（発展）", category: "kokusai", required: 2, rule: "4科目から1科目" },
  ],

  courses: [
    { code: "B101", name: "イノベーションの志", credits: 2, category: "basic", term: "前期", year: 1, required: true },
    { code: "B102", name: "ビジネス入門", credits: 2, category: "basic", term: "前期", year: 1, required: true },
    { code: "B103", name: "キャリアデザインⅠ", credits: 1, category: "basic", term: "前期", year: 2, required: true },
    { code: "B104", name: "キャリアデザインⅡ", credits: 1, category: "basic", term: "後期", year: 3, required: true },
    { code: "B105", name: "英語コア・スキルズⅠ", credits: 2, category: "basic", term: "前期", year: 1, required: true },
    { code: "B106", name: "英語コア・スキルズⅡ", credits: 2, category: "basic", term: "後期", year: 1, required: true },
    { code: "B107", name: "スタディスキル", credits: 2, category: "basic", term: "前期", year: 1, required: true },
    { code: "B108", name: "数学基礎", credits: 2, category: "basic", term: "後期", year: 1, required: true },
    { code: "K101", name: "マネジメント（経営学基礎）", credits: 2, category: "keiei", term: "前期", year: 1, required: true },
    { code: "K102", name: "マーケティング基礎", credits: 2, category: "keiei", term: "前期", year: 1, required: true },
    { code: "K103", name: "アカウンティング入門", credits: 2, category: "keiei", term: "後期", year: 1, required: true },
    { code: "K104", name: "企業法務基礎", credits: 2, category: "keiei", term: "後期", year: 1, required: true },
    { code: "I101", name: "ICT入門", credits: 2, category: "ict", term: "前期", year: 1, required: true },
    { code: "I102", name: "プログラミング基礎実習", credits: 2, category: "ict", term: "前期", year: 1, required: true },
    { code: "I103", name: "プロトタイピング実習", credits: 2, category: "ict", term: "後期", year: 1, required: true },
    { code: "R101", name: "プロジェクト入門", credits: 2, category: "ryoiki", term: "後期", year: 1, required: true },
    { code: "R102", name: "基礎プロジェクトⅠ", credits: 2, category: "ryoiki", term: "前期", year: 2, required: true },
    { code: "R103", name: "基礎プロジェクトⅡ", credits: 2, category: "ryoiki", term: "後期", year: 2, required: true },
    { code: "R104", name: "イノベーションプロジェクトA", credits: 1, category: "ryoiki", term: "前期", year: 2, required: true },
    { code: "R105", name: "イノベーションプロジェクトB", credits: 1, category: "ryoiki", term: "後期", year: 2, required: true },
    { code: "R106", name: "イノベーションプロジェクトC", credits: 1, category: "ryoiki", term: "後期", year: 3, required: true },
    { code: "R107", name: "イノベーションプロジェクトD", credits: 1, category: "ryoiki", term: "前期", year: 4, required: true },
    { code: "R108", name: "実習事前指導", credits: 1, category: "ryoiki", term: "後期", year: 2, required: true },
    { code: "R109", name: "臨地実務実習", credits: 20, category: "ryoiki", term: "前期", year: 3, required: true },
    { code: "R110", name: "実習事後指導", credits: 1, category: "ryoiki", term: "後期", year: 3, required: true },
    { code: "G101", name: "ビジネス英語実習Ⅰa", credits: 1, category: "kokusai", term: "前期", year: 1, required: true },
    { code: "G102", name: "ビジネス英語実習Ⅰb", credits: 1, category: "kokusai", term: "前期", year: 1, required: true },
    { code: "G103", name: "ビジネス英語実習Ⅱa", credits: 1, category: "kokusai", term: "後期", year: 1, required: true },
    { code: "G104", name: "ビジネス英語実習Ⅱb", credits: 1, category: "kokusai", term: "後期", year: 1, required: true },
    { code: "G105", name: "ビジネス英語実習Ⅲa", credits: 1, category: "kokusai", term: "前期", year: 2, required: true },
    { code: "G106", name: "ビジネス英語実習Ⅲb", credits: 1, category: "kokusai", term: "前期", year: 2, required: true },
    { code: "G107", name: "ビジネス英語実習Ⅳa", credits: 1, category: "kokusai", term: "後期", year: 2, required: true },
    { code: "G108", name: "ビジネス英語実習Ⅳb", credits: 1, category: "kokusai", term: "後期", year: 2, required: true },
    { code: "Z101", name: "プロジェクト実践演習Ⅰ", credits: 2, category: "sogo", term: "後期", year: 3, required: true },
    { code: "Z102", name: "プロジェクト実践演習Ⅱ", credits: 2, category: "sogo", term: "前期", year: 4, required: true },
    { code: "Z103", name: "プロジェクト実践演習Ⅲ", credits: 2, category: "sogo", term: "後期", year: 4, required: true },
    { code: "B109", name: "英米文化演習", credits: 2, category: "basic", term: "後期", year: 2 },
    { code: "B110", name: "社会調査法", credits: 2, category: "basic", term: "後期", year: 1 },
    { code: "S101", name: "イノベーション特講a", credits: 2, category: "sentaku", term: "前期", year: 1 },
    { code: "S102", name: "イノベーション特講b", credits: 2, category: "sentaku", term: "前期", year: 1 },
    { code: "S103", name: "イノベーション技法a", credits: 1, category: "sentaku", term: "前期", year: 1 },
    { code: "S104", name: "イノベーション技法b", credits: 1, category: "sentaku", term: "前期", year: 1 },
    { code: "Q01", name: "eスポーツ", credits: 2, category: "basic", term: "前期", year: 1, group: "◆" },
    { code: "Q02", name: "経営倫理", credits: 2, category: "basic", term: "前期", year: 2, group: "◆" },
    { code: "Q03", name: "サステナビリティ経営", credits: 2, category: "basic", term: "後期", year: 2, group: "◆" },
    { code: "Q04", name: "最新技術動向論", credits: 2, category: "basic", term: "後期", year: 2, group: "◆" },
    { code: "E01", name: "オペレーションズマネジメント", credits: 2, category: "keiei", term: "後期", year: 2, group: "▲" },
    { code: "E02", name: "問題形成と問題解決", credits: 2, category: "keiei", term: "後期", year: 2, group: "▲" },
    { code: "E03", name: "ビジネスゲームによる経営意思決定", credits: 2, category: "keiei", term: "後期", year: 3, group: "▲" },
    { code: "E04", name: "企業戦略論", credits: 2, category: "keiei", term: "後期", year: 4, group: "▲" },
    { code: "E05", name: "組織行動論", credits: 2, category: "keiei", term: "前期", year: 2, group: "▲" },
    { code: "E06", name: "人的資源管理論", credits: 2, category: "keiei", term: "後期", year: 2, group: "▲" },
    { code: "E07", name: "デザインと経営", credits: 2, category: "keiei", term: "前期", year: 2, group: "▲" },
    { code: "E08", name: "クロステックビジネスデザイン", credits: 2, category: "keiei", term: "前期", year: 4, group: "▲" },
    { code: "E09", name: "マーケット・イノベーション", credits: 2, category: "keiei", term: "後期", year: 1, group: "▲" },
    { code: "E10", name: "Webマーケティング", credits: 2, category: "keiei", term: "後期", year: 3, group: "▲" },
    { code: "E11", name: "アカウンティング応用", credits: 2, category: "keiei", term: "前期", year: 2, group: "▲" },
    { code: "E12", name: "ファイナンス入門", credits: 2, category: "keiei", term: "後期", year: 2, group: "▲" },
    { code: "E13", name: "起業資本政策入門", credits: 2, category: "keiei", term: "後期", year: 2, group: "▲" },
    { code: "E14", name: "コーポレートファイナンス", credits: 2, category: "keiei", term: "後期", year: 3, group: "▲" },
    { code: "E15", name: "税務会計・会計処理", credits: 2, category: "keiei", term: "後期", year: 4, group: "▲" },
    { code: "E16", name: "企業法務応用", credits: 2, category: "keiei", term: "前期", year: 2, group: "▲" },
    { code: "T01", name: "コンピュータアーキテクチャ", credits: 2, category: "ict", term: "前期", year: 1, group: "■" },
    { code: "T02", name: "オペレーティングシステム入門", credits: 2, category: "ict", term: "後期", year: 1, group: "■" },
    { code: "T03", name: "データ構造と処理法", credits: 2, category: "ict", term: "前期", year: 1, group: "■" },
    { code: "T04", name: "情報系数学応用A", credits: 2, category: "ict", term: "前期", year: 1, group: "■" },
    { code: "T05", name: "情報系数学応用B", credits: 2, category: "ict", term: "後期", year: 1, group: "■" },
    { code: "T06", name: "情報系数学応用C", credits: 2, category: "ict", term: "前期", year: 2, group: "■" },
    { code: "T07", name: "データベース", credits: 2, category: "ict", term: "後期", year: 1, group: "■" },
    { code: "T08", name: "情報システムのプロジェクト管理", credits: 2, category: "ict", term: "前期", year: 2, group: "■" },
    { code: "T09", name: "インフラストラクチャ構築演習", credits: 2, category: "ict", term: "後期", year: 2, group: "■" },
    { code: "T10", name: "システムインテグレーション", credits: 2, category: "ict", term: "後期", year: 3, group: "■" },
    { code: "T11", name: "クラウド活用演習", credits: 2, category: "ict", term: "後期", year: 3, group: "■" },
    { code: "T12", name: "デザイン入門", credits: 2, category: "ict", term: "前期", year: 1, group: "■" },
    { code: "T13", name: "インタラクションデザイン入門", credits: 2, category: "ict", term: "後期", year: 1, group: "■" },
    { code: "T14", name: "UXデザイン", credits: 2, category: "ict", term: "後期", year: 2, group: "■" },
    { code: "T15", name: "モデル化と要求開発", credits: 2, category: "ict", term: "後期", year: 3, group: "■" },
    { code: "T16", name: "ソフトウェアプロセスと品質", credits: 2, category: "ict", term: "前期", year: 4, group: "■" },
    { code: "T17", name: "電子回路", credits: 2, category: "ict", term: "前期", year: 2, group: "■" },
    { code: "T18", name: "IoT", credits: 2, category: "ict", term: "後期", year: 3, group: "■" },
    { code: "T19", name: "インタラクションデザイン応用", credits: 2, category: "ict", term: "前期", year: 4, group: "■" },
    { code: "T20", name: "ネットワーク技術", credits: 2, category: "ict", term: "後期", year: 1, group: "■" },
    { code: "T21", name: "ネットワーク構築Ⅰ", credits: 2, category: "ict", term: "前期", year: 2, group: "■" },
    { code: "T22", name: "ネットワーク構築Ⅱ", credits: 2, category: "ict", term: "後期", year: 2, group: "■" },
    { code: "T23", name: "ネットワーク構築Ⅲ", credits: 2, category: "ict", term: "後期", year: 3, group: "■" },
    { code: "T24", name: "情報セキュリティⅠ", credits: 2, category: "ict", term: "前期", year: 2, group: "■" },
    { code: "T25", name: "情報セキュリティⅡ", credits: 2, category: "ict", term: "後期", year: 2, group: "■" },
    { code: "T26", name: "情報セキュリティⅢ", credits: 2, category: "ict", term: "後期", year: 3, group: "■" },
    { code: "T27", name: "データサイエンス基礎", credits: 2, category: "ict", term: "前期", year: 2, group: "■" },
    { code: "T28", name: "データサイエンス応用", credits: 2, category: "ict", term: "後期", year: 2, group: "■" },
    { code: "T29", name: "ビッグデータ", credits: 2, category: "ict", term: "後期", year: 3, group: "■" },
    { code: "T30", name: "AI", credits: 2, category: "ict", term: "前期", year: 4, group: "■" },
    { code: "P01", name: "プログラミング応用実習（Webプログラミング）", credits: 2, category: "ict", term: "前期", year: 2, group: "□" },
    { code: "P02", name: "プログラミング応用実習（デザインプロトタイピング）", credits: 2, category: "ict", term: "前期", year: 2, group: "□" },
    { code: "P03", name: "プログラミング応用実習（ネットワークプログラミング）", credits: 2, category: "ict", term: "前期", year: 2, group: "□" },
    { code: "C01", name: "Business Discussion and Debate", credits: 2, category: "kokusai", term: "後期", year: 3, group: "◎" },
    { code: "C02", name: "Business Interpretation", credits: 2, category: "kokusai", term: "後期", year: 3, group: "◎" },
    { code: "C03", name: "Business Presentation", credits: 2, category: "kokusai", term: "前期", year: 4, group: "◎" },
    { code: "C04", name: "Global Business Pitch", credits: 2, category: "kokusai", term: "前期", year: 4, group: "◎" },
    { code: "C05", name: "Business Negotiation", credits: 2, category: "kokusai", term: "後期", year: 4, group: "◎" },
    { code: "C06", name: "中国語コミュニケーション（初級）", credits: 2, category: "kokusai", term: "前期", year: 4, group: "◎" },
    { code: "C07", name: "中国語コミュニケーション（中級）", credits: 2, category: "kokusai", term: "前期", year: 4, group: "◎" },
    { code: "M01", name: "日本文化", credits: 2, category: "kokusai", term: "前期", year: 2, group: "★" },
    { code: "M02", name: "多文化理解", credits: 2, category: "kokusai", term: "後期", year: 2, group: "★" },
    { code: "M03", name: "比較宗教論", credits: 2, category: "kokusai", term: "後期", year: 2, group: "★" },
    { code: "M04", name: "国際情勢論", credits: 2, category: "kokusai", term: "後期", year: 3, group: "★" },
    { code: "M05", name: "国際開発論", credits: 2, category: "kokusai", term: "前期", year: 4, group: "★" },
    { code: "M06", name: "国際メディア論", credits: 2, category: "kokusai", term: "前期", year: 4, group: "★" },
    { code: "D01", name: "製造業における国際化", credits: 2, category: "kokusai", term: "後期", year: 3, group: "☆" },
    { code: "D02", name: "ファイナンス業における国際化", credits: 2, category: "kokusai", term: "前期", year: 4, group: "☆" },
    { code: "D03", name: "サービス業における国際化", credits: 2, category: "kokusai", term: "前期", year: 4, group: "☆" },
    { code: "D04", name: "農業・林業・漁業における国際化", credits: 2, category: "kokusai", term: "後期", year: 4, group: "☆" },
  ],

  transcript: [],
};

/* ===== 先輩の評価（サンプル） ===== */
DATA.reviews = {
  "B101": {
    "stars": 4,
    "count": 13,
    "difficulty": 3,
    "attendance": 5,
    "exam": "レポート",
    "tags": [
      "楽単"
    ],
    "comments": [
      {
        "year": 3,
        "text": "グループワークが多く、他の人の意見を聞くのが楽しかったです。"
      },
      {
        "year": 4,
        "text": "テストは持ち込み可。配布レジュメからそのまま出ます。"
      }
    ]
  },
  "B102": {
    "stars": 4,
    "count": 13,
    "difficulty": 3,
    "attendance": 2,
    "exam": "筆記試験",
    "tags": [
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "先生の話が面白くて、経営の実例がたくさん出てきます。"
      },
      {
        "year": 4,
        "text": "グループワークが多く、他の人の意見を聞くのが楽しかったです。"
      }
    ]
  },
  "B103": {
    "stars": 3.9,
    "count": 12,
    "difficulty": 2,
    "attendance": 4,
    "exam": "なし",
    "tags": [
      "グループワーク",
      "レポート"
    ],
    "comments": [
      {
        "year": 4,
        "text": "毎回の小レポートが軽く、単位は取りやすいです。出席はちゃんと取りましょう。"
      },
      {
        "year": 3,
        "text": "レポートの文字数が多め。早めに書き始めれば問題ありません。"
      }
    ]
  },
  "B104": {
    "stars": 3.3,
    "count": 6,
    "difficulty": 2,
    "attendance": 3,
    "exam": "レポート",
    "tags": [
      "少人数",
      "演習"
    ],
    "comments": [
      {
        "year": 4,
        "text": "グループワークが多く、他の人の意見を聞くのが楽しかったです。"
      },
      {
        "year": 3,
        "text": "毎回の小レポートが軽く、単位は取りやすいです。出席はちゃんと取りましょう。"
      }
    ]
  },
  "B105": {
    "stars": 4.7,
    "count": 20,
    "difficulty": 4,
    "attendance": 2,
    "exam": "小テスト",
    "tags": [
      "グループワーク"
    ],
    "comments": [
      {
        "year": 4,
        "text": "毎回の小レポートが軽く、単位は取りやすいです。出席はちゃんと取りましょう。"
      },
      {
        "year": 3,
        "text": "レポートの文字数が多め。早めに書き始めれば問題ありません。"
      }
    ]
  },
  "B106": {
    "stars": 4.3,
    "count": 16,
    "difficulty": 3,
    "attendance": 5,
    "exam": "小テスト",
    "tags": [
      "英語"
    ],
    "comments": [
      {
        "year": 4,
        "text": "毎回の小レポートが軽く、単位は取りやすいです。出席はちゃんと取りましょう。"
      }
    ]
  },
  "B107": {
    "stars": 3.4,
    "count": 7,
    "difficulty": 3,
    "attendance": 4,
    "exam": "筆記試験",
    "tags": [
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "テストは持ち込み可。配布レジュメからそのまま出ます。"
      },
      {
        "year": 4,
        "text": "先生の話が面白くて、経営の実例がたくさん出てきます。"
      }
    ]
  },
  "B108": {
    "stars": 3.2,
    "count": 5,
    "difficulty": 4,
    "attendance": 3,
    "exam": "レポート",
    "tags": [
      "演習"
    ],
    "comments": [
      {
        "year": 3,
        "text": "テストは持ち込み可。配布レジュメからそのまま出ます。"
      },
      {
        "year": 4,
        "text": "毎回の小レポートが軽く、単位は取りやすいです。出席はちゃんと取りましょう。"
      }
    ]
  },
  "K101": {
    "stars": 4.6,
    "count": 19,
    "difficulty": 3,
    "attendance": 2,
    "exam": "レポート",
    "tags": [
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "毎回のリアクションペーパーが成績の3割。出席が大事です。"
      },
      {
        "year": 4,
        "text": "事例分析の発表があります。経営に興味がある人にはおすすめ。"
      }
    ]
  },
  "K102": {
    "stars": 3.2,
    "count": 5,
    "difficulty": 4,
    "attendance": 2,
    "exam": "発表",
    "tags": [
      "出席重視"
    ],
    "comments": [
      {
        "year": 3,
        "text": "先生によって難易度が変わります。シラバスの評価方法を必ず確認。"
      },
      {
        "year": 4,
        "text": "テストは論述。授業ノートをそのまま覚えれば大丈夫でした。"
      }
    ]
  },
  "K103": {
    "stars": 3.7,
    "count": 10,
    "difficulty": 3,
    "attendance": 5,
    "exam": "なし",
    "tags": [
      "英語"
    ],
    "comments": [
      {
        "year": 4,
        "text": "毎回のリアクションペーパーが成績の3割。出席が大事です。"
      },
      {
        "year": 3,
        "text": "就活で使える話が多い。2年前期に取ってよかったです。"
      }
    ]
  },
  "K104": {
    "stars": 4.7,
    "count": 20,
    "difficulty": 4,
    "attendance": 5,
    "exam": "小テスト",
    "tags": [
      "英語"
    ],
    "comments": [
      {
        "year": 4,
        "text": "事例分析の発表があります。経営に興味がある人にはおすすめ。"
      }
    ]
  },
  "I101": {
    "stars": 3.9,
    "count": 12,
    "difficulty": 2,
    "attendance": 3,
    "exam": "筆記試験",
    "tags": [
      "英語",
      "出席重視"
    ],
    "comments": [
      {
        "year": 4,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      },
      {
        "year": 3,
        "text": "レポートよりテスト中心。過去問を回すのが一番です。"
      }
    ]
  },
  "I102": {
    "stars": 4.5,
    "count": 18,
    "difficulty": 2,
    "attendance": 3,
    "exam": "小テスト",
    "tags": [
      "英語",
      "テスト"
    ],
    "comments": [
      {
        "year": 4,
        "text": "レポートよりテスト中心。過去問を回すのが一番です。"
      },
      {
        "year": 3,
        "text": "前提知識がなくても大丈夫。ただし課題は早めに。"
      }
    ]
  },
  "I103": {
    "stars": 4.5,
    "count": 18,
    "difficulty": 2,
    "attendance": 4,
    "exam": "なし",
    "tags": [
      "レポート",
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      },
      {
        "year": 3,
        "text": "前提知識がなくても大丈夫。ただし課題は早めに。"
      }
    ]
  },
  "R101": {
    "stars": 3.2,
    "count": 5,
    "difficulty": 4,
    "attendance": 5,
    "exam": "レポート",
    "tags": [
      "楽単"
    ],
    "comments": [
      {
        "year": 3,
        "text": "フィールドワークがあり、実際の現場を見られるのが貴重でした。"
      },
      {
        "year": 4,
        "text": "座学中心で楽単寄り。テスト前に配布資料を見直せばOK。"
      }
    ]
  },
  "R102": {
    "stars": 4.6,
    "count": 19,
    "difficulty": 3,
    "attendance": 2,
    "exam": "レポート",
    "tags": [
      "出席重視"
    ],
    "comments": [
      {
        "year": 3,
        "text": "必修なので全員取ります。出席3分の2は必ず守ってください。"
      }
    ]
  },
  "R103": {
    "stars": 4.2,
    "count": 15,
    "difficulty": 2,
    "attendance": 4,
    "exam": "小テスト",
    "tags": [
      "テスト",
      "出席重視"
    ],
    "comments": [
      {
        "year": 3,
        "text": "フィールドワークがあり、実際の現場を見られるのが貴重でした。"
      },
      {
        "year": 4,
        "text": "必修なので全員取ります。出席3分の2は必ず守ってください。"
      }
    ]
  },
  "R104": {
    "stars": 3.3,
    "count": 6,
    "difficulty": 2,
    "attendance": 5,
    "exam": "発表",
    "tags": [
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "レポートが1本。テーマは自由なので書きやすいです。"
      },
      {
        "year": 3,
        "text": "フィールドワークがあり、実際の現場を見られるのが貴重でした。"
      }
    ]
  },
  "R105": {
    "stars": 3.5,
    "count": 8,
    "difficulty": 4,
    "attendance": 5,
    "exam": "レポート",
    "tags": [
      "英語"
    ],
    "comments": [
      {
        "year": 4,
        "text": "レポートが1本。テーマは自由なので書きやすいです。"
      },
      {
        "year": 3,
        "text": "座学中心で楽単寄り。テスト前に配布資料を見直せばOK。"
      }
    ]
  },
  "R106": {
    "stars": 3.7,
    "count": 10,
    "difficulty": 3,
    "attendance": 4,
    "exam": "なし",
    "tags": [
      "グループワーク"
    ],
    "comments": [
      {
        "year": 4,
        "text": "必修なので全員取ります。出席3分の2は必ず守ってください。"
      },
      {
        "year": 3,
        "text": "先生の実務経験の話がためになります。"
      }
    ]
  },
  "R107": {
    "stars": 4.1,
    "count": 14,
    "difficulty": 4,
    "attendance": 5,
    "exam": "発表",
    "tags": [
      "英語"
    ],
    "comments": [
      {
        "year": 4,
        "text": "座学中心で楽単寄り。テスト前に配布資料を見直せばOK。"
      },
      {
        "year": 3,
        "text": "フィールドワークがあり、実際の現場を見られるのが貴重でした。"
      }
    ]
  },
  "R108": {
    "stars": 3,
    "count": 3,
    "difficulty": 2,
    "attendance": 3,
    "exam": "筆記試験",
    "tags": [
      "楽単",
      "レポート"
    ],
    "comments": [
      {
        "year": 3,
        "text": "必修なので全員取ります。出席3分の2は必ず守ってください。"
      },
      {
        "year": 4,
        "text": "フィールドワークがあり、実際の現場を見られるのが貴重でした。"
      }
    ]
  },
  "R109": {
    "stars": 3,
    "count": 3,
    "difficulty": 2,
    "attendance": 2,
    "exam": "なし",
    "tags": [
      "テスト",
      "レポート"
    ],
    "comments": [
      {
        "year": 3,
        "text": "座学中心で楽単寄り。テスト前に配布資料を見直せばOK。"
      },
      {
        "year": 4,
        "text": "レポートが1本。テーマは自由なので書きやすいです。"
      }
    ]
  },
  "R110": {
    "stars": 4.4,
    "count": 17,
    "difficulty": 4,
    "attendance": 3,
    "exam": "レポート",
    "tags": [
      "演習"
    ],
    "comments": [
      {
        "year": 3,
        "text": "座学中心で楽単寄り。テスト前に配布資料を見直せばOK。"
      },
      {
        "year": 4,
        "text": "必修なので全員取ります。出席3分の2は必ず守ってください。"
      }
    ]
  },
  "G101": {
    "stars": 4,
    "count": 13,
    "difficulty": 3,
    "attendance": 3,
    "exam": "小テスト",
    "tags": [
      "演習"
    ],
    "comments": [
      {
        "year": 3,
        "text": "国際系はレポートが英語のことも。辞書を忘れずに。"
      },
      {
        "year": 4,
        "text": "先生が優しく、質問しやすい雰囲気でした。"
      }
    ]
  },
  "G102": {
    "stars": 4,
    "count": 13,
    "difficulty": 3,
    "attendance": 3,
    "exam": "なし",
    "tags": [
      "演習"
    ],
    "comments": [
      {
        "year": 3,
        "text": "英語でのディスカッションがあります。予習を怠るとつらいです。"
      },
      {
        "year": 4,
        "text": "国際系はレポートが英語のことも。辞書を忘れずに。"
      }
    ]
  },
  "G103": {
    "stars": 3.3,
    "count": 6,
    "difficulty": 2,
    "attendance": 5,
    "exam": "なし",
    "tags": [
      "英語",
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      },
      {
        "year": 3,
        "text": "先生が優しく、質問しやすい雰囲気でした。"
      }
    ]
  },
  "G104": {
    "stars": 4.1,
    "count": 14,
    "difficulty": 4,
    "attendance": 2,
    "exam": "筆記試験",
    "tags": [
      "レポート"
    ],
    "comments": [
      {
        "year": 4,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      }
    ]
  },
  "G105": {
    "stars": 3,
    "count": 3,
    "difficulty": 2,
    "attendance": 3,
    "exam": "なし",
    "tags": [
      "楽単",
      "英語"
    ],
    "comments": [
      {
        "year": 3,
        "text": "国際系はレポートが英語のことも。辞書を忘れずに。"
      }
    ]
  },
  "G106": {
    "stars": 3,
    "count": 3,
    "difficulty": 2,
    "attendance": 4,
    "exam": "なし",
    "tags": [
      "出席重視",
      "レポート"
    ],
    "comments": [
      {
        "year": 3,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      },
      {
        "year": 4,
        "text": "先生が優しく、質問しやすい雰囲気でした。"
      }
    ]
  },
  "G107": {
    "stars": 4.3,
    "count": 16,
    "difficulty": 3,
    "attendance": 3,
    "exam": "なし",
    "tags": [
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "発表が中心。人前で話す練習になります。"
      },
      {
        "year": 3,
        "text": "国際系はレポートが英語のことも。辞書を忘れずに。"
      }
    ]
  },
  "G108": {
    "stars": 3.3,
    "count": 6,
    "difficulty": 2,
    "attendance": 5,
    "exam": "発表",
    "tags": [
      "少人数",
      "出席重視"
    ],
    "comments": [
      {
        "year": 4,
        "text": "国際系はレポートが英語のことも。辞書を忘れずに。"
      },
      {
        "year": 3,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      }
    ]
  },
  "Z101": {
    "stars": 4.3,
    "count": 16,
    "difficulty": 3,
    "attendance": 2,
    "exam": "筆記試験",
    "tags": [
      "レポート"
    ],
    "comments": [
      {
        "year": 4,
        "text": "ゼミの先生との相性が大きいです。早めに相談しましょう。"
      },
      {
        "year": 3,
        "text": "卒業研究は1年かけて進めます。テーマ決めが一番大事。"
      }
    ]
  },
  "Z102": {
    "stars": 4.7,
    "count": 20,
    "difficulty": 4,
    "attendance": 2,
    "exam": "小テスト",
    "tags": [
      "レポート"
    ],
    "comments": [
      {
        "year": 4,
        "text": "中間発表があるので、計画的に進める必要があります。"
      }
    ]
  },
  "Z103": {
    "stars": 4.5,
    "count": 18,
    "difficulty": 2,
    "attendance": 3,
    "exam": "レポート",
    "tags": [
      "英語",
      "レポート"
    ],
    "comments": [
      {
        "year": 4,
        "text": "卒業研究は1年かけて進めます。テーマ決めが一番大事。"
      },
      {
        "year": 3,
        "text": "中間発表があるので、計画的に進める必要があります。"
      }
    ]
  },
  "B109": {
    "stars": 4.2,
    "count": 15,
    "difficulty": 2,
    "attendance": 3,
    "exam": "筆記試験",
    "tags": [
      "楽単",
      "レポート"
    ],
    "comments": [
      {
        "year": 3,
        "text": "毎回の小レポートが軽く、単位は取りやすいです。出席はちゃんと取りましょう。"
      },
      {
        "year": 4,
        "text": "グループワークが多く、他の人の意見を聞くのが楽しかったです。"
      }
    ]
  },
  "B110": {
    "stars": 3.6,
    "count": 9,
    "difficulty": 2,
    "attendance": 2,
    "exam": "レポート",
    "tags": [
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "グループワークが多く、他の人の意見を聞くのが楽しかったです。"
      },
      {
        "year": 4,
        "text": "毎回の小レポートが軽く、単位は取りやすいです。出席はちゃんと取りましょう。"
      }
    ]
  },
  "S101": {
    "stars": 3.1,
    "count": 4,
    "difficulty": 3,
    "attendance": 2,
    "exam": "発表",
    "tags": [
      "グループワーク"
    ],
    "comments": [
      {
        "year": 4,
        "text": "少人数で議論が多い。発言すると評価が上がります。"
      }
    ]
  },
  "S102": {
    "stars": 4.5,
    "count": 18,
    "difficulty": 2,
    "attendance": 5,
    "exam": "筆記試験",
    "tags": [
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "少人数で議論が多い。発言すると評価が上がります。"
      },
      {
        "year": 3,
        "text": "他学部の学生もいて刺激になります。"
      }
    ]
  },
  "S103": {
    "stars": 4.4,
    "count": 17,
    "difficulty": 4,
    "attendance": 3,
    "exam": "発表",
    "tags": [
      "楽単"
    ],
    "comments": [
      {
        "year": 3,
        "text": "テストなし・レポートのみ。テーマ選びが肝心です。"
      },
      {
        "year": 4,
        "text": "少人数で議論が多い。発言すると評価が上がります。"
      }
    ]
  },
  "S104": {
    "stars": 3.4,
    "count": 7,
    "difficulty": 3,
    "attendance": 4,
    "exam": "筆記試験",
    "tags": [
      "出席重視"
    ],
    "comments": [
      {
        "year": 3,
        "text": "楽単というより、ちゃんと学べる科目でした。"
      },
      {
        "year": 4,
        "text": "他学部の学生もいて刺激になります。"
      }
    ]
  },
  "Q01": {
    "stars": 4,
    "count": 13,
    "difficulty": 3,
    "attendance": 4,
    "exam": "なし",
    "tags": [
      "出席重視"
    ],
    "comments": [
      {
        "year": 3,
        "text": "グループワークが多く、他の人の意見を聞くのが楽しかったです。"
      },
      {
        "year": 4,
        "text": "レポートの文字数が多め。早めに書き始めれば問題ありません。"
      }
    ]
  },
  "Q02": {
    "stars": 3.9,
    "count": 12,
    "difficulty": 2,
    "attendance": 2,
    "exam": "レポート",
    "tags": [
      "レポート",
      "英語"
    ],
    "comments": [
      {
        "year": 4,
        "text": "テストは持ち込み可。配布レジュメからそのまま出ます。"
      },
      {
        "year": 3,
        "text": "毎回の小レポートが軽く、単位は取りやすいです。出席はちゃんと取りましょう。"
      }
    ]
  },
  "Q03": {
    "stars": 4.1,
    "count": 14,
    "difficulty": 4,
    "attendance": 5,
    "exam": "小テスト",
    "tags": [
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "グループワークが多く、他の人の意見を聞くのが楽しかったです。"
      },
      {
        "year": 3,
        "text": "毎回の小レポートが軽く、単位は取りやすいです。出席はちゃんと取りましょう。"
      }
    ]
  },
  "Q04": {
    "stars": 3.3,
    "count": 6,
    "difficulty": 2,
    "attendance": 4,
    "exam": "筆記試験",
    "tags": [
      "グループワーク"
    ],
    "comments": [
      {
        "year": 4,
        "text": "グループワークが多く、他の人の意見を聞くのが楽しかったです。"
      },
      {
        "year": 3,
        "text": "先生の話が面白くて、経営の実例がたくさん出てきます。"
      }
    ]
  },
  "E01": {
    "stars": 3.1,
    "count": 4,
    "difficulty": 3,
    "attendance": 3,
    "exam": "発表",
    "tags": [
      "英語"
    ],
    "comments": [
      {
        "year": 4,
        "text": "先生によって難易度が変わります。シラバスの評価方法を必ず確認。"
      },
      {
        "year": 3,
        "text": "テストは論述。授業ノートをそのまま覚えれば大丈夫でした。"
      }
    ]
  },
  "E02": {
    "stars": 3.1,
    "count": 4,
    "difficulty": 3,
    "attendance": 5,
    "exam": "筆記試験",
    "tags": [
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "テストは論述。授業ノートをそのまま覚えれば大丈夫でした。"
      },
      {
        "year": 3,
        "text": "先生によって難易度が変わります。シラバスの評価方法を必ず確認。"
      }
    ]
  },
  "E03": {
    "stars": 4.6,
    "count": 19,
    "difficulty": 3,
    "attendance": 2,
    "exam": "筆記試験",
    "tags": [
      "出席重視"
    ],
    "comments": [
      {
        "year": 3,
        "text": "テストは論述。授業ノートをそのまま覚えれば大丈夫でした。"
      },
      {
        "year": 4,
        "text": "毎回のリアクションペーパーが成績の3割。出席が大事です。"
      }
    ]
  },
  "E04": {
    "stars": 3.9,
    "count": 12,
    "difficulty": 2,
    "attendance": 2,
    "exam": "発表",
    "tags": [
      "グループワーク",
      "レポート"
    ],
    "comments": [
      {
        "year": 4,
        "text": "テストは論述。授業ノートをそのまま覚えれば大丈夫でした。"
      }
    ]
  },
  "E05": {
    "stars": 4.4,
    "count": 17,
    "difficulty": 4,
    "attendance": 3,
    "exam": "なし",
    "tags": [
      "演習"
    ],
    "comments": [
      {
        "year": 3,
        "text": "事例分析の発表があります。経営に興味がある人にはおすすめ。"
      },
      {
        "year": 4,
        "text": "先生によって難易度が変わります。シラバスの評価方法を必ず確認。"
      }
    ]
  },
  "E06": {
    "stars": 3.6,
    "count": 9,
    "difficulty": 2,
    "attendance": 4,
    "exam": "筆記試験",
    "tags": [
      "テスト",
      "出席重視"
    ],
    "comments": [
      {
        "year": 3,
        "text": "テストは論述。授業ノートをそのまま覚えれば大丈夫でした。"
      },
      {
        "year": 4,
        "text": "先生によって難易度が変わります。シラバスの評価方法を必ず確認。"
      }
    ]
  },
  "E07": {
    "stars": 4.7,
    "count": 20,
    "difficulty": 4,
    "attendance": 5,
    "exam": "レポート",
    "tags": [
      "英語"
    ],
    "comments": [
      {
        "year": 4,
        "text": "先生によって難易度が変わります。シラバスの評価方法を必ず確認。"
      },
      {
        "year": 3,
        "text": "テストは論述。授業ノートをそのまま覚えれば大丈夫でした。"
      }
    ]
  },
  "E08": {
    "stars": 3.6,
    "count": 9,
    "difficulty": 2,
    "attendance": 4,
    "exam": "筆記試験",
    "tags": [
      "出席重視",
      "グループワーク"
    ],
    "comments": [
      {
        "year": 3,
        "text": "就活で使える話が多い。2年前期に取ってよかったです。"
      },
      {
        "year": 4,
        "text": "先生によって難易度が変わります。シラバスの評価方法を必ず確認。"
      }
    ]
  },
  "E09": {
    "stars": 3.6,
    "count": 9,
    "difficulty": 2,
    "attendance": 3,
    "exam": "なし",
    "tags": [
      "演習",
      "グループワーク"
    ],
    "comments": [
      {
        "year": 3,
        "text": "事例分析の発表があります。経営に興味がある人にはおすすめ。"
      },
      {
        "year": 4,
        "text": "先生によって難易度が変わります。シラバスの評価方法を必ず確認。"
      }
    ]
  },
  "E10": {
    "stars": 4.4,
    "count": 17,
    "difficulty": 4,
    "attendance": 3,
    "exam": "発表",
    "tags": [
      "演習"
    ],
    "comments": [
      {
        "year": 3,
        "text": "就活で使える話が多い。2年前期に取ってよかったです。"
      },
      {
        "year": 4,
        "text": "テストは論述。授業ノートをそのまま覚えれば大丈夫でした。"
      }
    ]
  },
  "E11": {
    "stars": 4.2,
    "count": 15,
    "difficulty": 2,
    "attendance": 3,
    "exam": "発表",
    "tags": [
      "演習",
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "就活で使える話が多い。2年前期に取ってよかったです。"
      },
      {
        "year": 4,
        "text": "テストは論述。授業ノートをそのまま覚えれば大丈夫でした。"
      }
    ]
  },
  "E12": {
    "stars": 3.8,
    "count": 11,
    "difficulty": 4,
    "attendance": 4,
    "exam": "小テスト",
    "tags": [
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "毎回のリアクションペーパーが成績の3割。出席が大事です。"
      },
      {
        "year": 4,
        "text": "事例分析の発表があります。経営に興味がある人にはおすすめ。"
      }
    ]
  },
  "E13": {
    "stars": 4.5,
    "count": 18,
    "difficulty": 2,
    "attendance": 4,
    "exam": "小テスト",
    "tags": [
      "グループワーク",
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "先生によって難易度が変わります。シラバスの評価方法を必ず確認。"
      },
      {
        "year": 3,
        "text": "事例分析の発表があります。経営に興味がある人にはおすすめ。"
      }
    ]
  },
  "E14": {
    "stars": 4.1,
    "count": 14,
    "difficulty": 4,
    "attendance": 2,
    "exam": "レポート",
    "tags": [
      "グループワーク"
    ],
    "comments": [
      {
        "year": 4,
        "text": "先生によって難易度が変わります。シラバスの評価方法を必ず確認。"
      },
      {
        "year": 3,
        "text": "事例分析の発表があります。経営に興味がある人にはおすすめ。"
      }
    ]
  },
  "E15": {
    "stars": 4,
    "count": 13,
    "difficulty": 3,
    "attendance": 5,
    "exam": "レポート",
    "tags": [
      "楽単"
    ],
    "comments": [
      {
        "year": 3,
        "text": "毎回のリアクションペーパーが成績の3割。出席が大事です。"
      },
      {
        "year": 4,
        "text": "テストは論述。授業ノートをそのまま覚えれば大丈夫でした。"
      }
    ]
  },
  "E16": {
    "stars": 3.9,
    "count": 12,
    "difficulty": 2,
    "attendance": 3,
    "exam": "発表",
    "tags": [
      "少人数",
      "演習"
    ],
    "comments": [
      {
        "year": 4,
        "text": "事例分析の発表があります。経営に興味がある人にはおすすめ。"
      },
      {
        "year": 3,
        "text": "テストは論述。授業ノートをそのまま覚えれば大丈夫でした。"
      }
    ]
  },
  "T01": {
    "stars": 4.6,
    "count": 19,
    "difficulty": 3,
    "attendance": 2,
    "exam": "発表",
    "tags": [
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      },
      {
        "year": 4,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      }
    ]
  },
  "T02": {
    "stars": 4.6,
    "count": 19,
    "difficulty": 3,
    "attendance": 2,
    "exam": "筆記試験",
    "tags": [
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      },
      {
        "year": 4,
        "text": "レポートよりテスト中心。過去問を回すのが一番です。"
      }
    ]
  },
  "T03": {
    "stars": 3.2,
    "count": 5,
    "difficulty": 4,
    "attendance": 3,
    "exam": "なし",
    "tags": [
      "演習"
    ],
    "comments": [
      {
        "year": 3,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      },
      {
        "year": 4,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      }
    ]
  },
  "T04": {
    "stars": 4.3,
    "count": 16,
    "difficulty": 3,
    "attendance": 3,
    "exam": "発表",
    "tags": [
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      },
      {
        "year": 3,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      }
    ]
  },
  "T05": {
    "stars": 4.5,
    "count": 18,
    "difficulty": 2,
    "attendance": 3,
    "exam": "筆記試験",
    "tags": [
      "英語",
      "出席重視"
    ],
    "comments": [
      {
        "year": 4,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      },
      {
        "year": 3,
        "text": "レポートよりテスト中心。過去問を回すのが一番です。"
      }
    ]
  },
  "T06": {
    "stars": 3.9,
    "count": 12,
    "difficulty": 2,
    "attendance": 5,
    "exam": "筆記試験",
    "tags": [
      "少人数",
      "テスト"
    ],
    "comments": [
      {
        "year": 4,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      },
      {
        "year": 3,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      }
    ]
  },
  "T07": {
    "stars": 4.4,
    "count": 17,
    "difficulty": 4,
    "attendance": 2,
    "exam": "なし",
    "tags": [
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      },
      {
        "year": 4,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      }
    ]
  },
  "T08": {
    "stars": 3.8,
    "count": 11,
    "difficulty": 4,
    "attendance": 5,
    "exam": "レポート",
    "tags": [
      "演習"
    ],
    "comments": [
      {
        "year": 3,
        "text": "前提知識がなくても大丈夫。ただし課題は早めに。"
      },
      {
        "year": 4,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      }
    ]
  },
  "T09": {
    "stars": 4.2,
    "count": 15,
    "difficulty": 2,
    "attendance": 4,
    "exam": "小テスト",
    "tags": [
      "出席重視",
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      }
    ]
  },
  "T10": {
    "stars": 4.6,
    "count": 19,
    "difficulty": 3,
    "attendance": 2,
    "exam": "発表",
    "tags": [
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      },
      {
        "year": 4,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      }
    ]
  },
  "T11": {
    "stars": 4.3,
    "count": 16,
    "difficulty": 3,
    "attendance": 5,
    "exam": "なし",
    "tags": [
      "英語"
    ],
    "comments": [
      {
        "year": 4,
        "text": "レポートよりテスト中心。過去問を回すのが一番です。"
      },
      {
        "year": 3,
        "text": "前提知識がなくても大丈夫。ただし課題は早めに。"
      }
    ]
  },
  "T12": {
    "stars": 3.5,
    "count": 8,
    "difficulty": 4,
    "attendance": 5,
    "exam": "レポート",
    "tags": [
      "英語"
    ],
    "comments": [
      {
        "year": 4,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      },
      {
        "year": 3,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      }
    ]
  },
  "T13": {
    "stars": 3.5,
    "count": 8,
    "difficulty": 4,
    "attendance": 2,
    "exam": "小テスト",
    "tags": [
      "グループワーク"
    ],
    "comments": [
      {
        "year": 4,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      },
      {
        "year": 3,
        "text": "前提知識がなくても大丈夫。ただし課題は早めに。"
      }
    ]
  },
  "T14": {
    "stars": 4.7,
    "count": 20,
    "difficulty": 4,
    "attendance": 3,
    "exam": "なし",
    "tags": [
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      },
      {
        "year": 3,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      }
    ]
  },
  "T15": {
    "stars": 4.5,
    "count": 18,
    "difficulty": 2,
    "attendance": 2,
    "exam": "レポート",
    "tags": [
      "グループワーク"
    ],
    "comments": [
      {
        "year": 4,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      },
      {
        "year": 3,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      }
    ]
  },
  "T16": {
    "stars": 3.8,
    "count": 11,
    "difficulty": 4,
    "attendance": 5,
    "exam": "小テスト",
    "tags": [
      "楽単"
    ],
    "comments": [
      {
        "year": 3,
        "text": "前提知識がなくても大丈夫。ただし課題は早めに。"
      },
      {
        "year": 4,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      }
    ]
  },
  "T17": {
    "stars": 4.1,
    "count": 14,
    "difficulty": 4,
    "attendance": 3,
    "exam": "なし",
    "tags": [
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      },
      {
        "year": 3,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      }
    ]
  },
  "T18": {
    "stars": 4.2,
    "count": 15,
    "difficulty": 2,
    "attendance": 2,
    "exam": "筆記試験",
    "tags": [
      "テスト",
      "出席重視"
    ],
    "comments": [
      {
        "year": 3,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      },
      {
        "year": 4,
        "text": "レポートよりテスト中心。過去問を回すのが一番です。"
      }
    ]
  },
  "T19": {
    "stars": 3,
    "count": 3,
    "difficulty": 2,
    "attendance": 5,
    "exam": "レポート",
    "tags": [
      "楽単",
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "レポートよりテスト中心。過去問を回すのが一番です。"
      },
      {
        "year": 4,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      }
    ]
  },
  "T20": {
    "stars": 3.4,
    "count": 7,
    "difficulty": 3,
    "attendance": 2,
    "exam": "レポート",
    "tags": [
      "出席重視"
    ],
    "comments": [
      {
        "year": 3,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      }
    ]
  },
  "T21": {
    "stars": 3,
    "count": 3,
    "difficulty": 2,
    "attendance": 2,
    "exam": "なし",
    "tags": [
      "テスト",
      "演習"
    ],
    "comments": [
      {
        "year": 3,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      },
      {
        "year": 4,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      }
    ]
  },
  "T22": {
    "stars": 4.4,
    "count": 17,
    "difficulty": 4,
    "attendance": 4,
    "exam": "発表",
    "tags": [
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      },
      {
        "year": 4,
        "text": "レポートよりテスト中心。過去問を回すのが一番です。"
      }
    ]
  },
  "T23": {
    "stars": 3.8,
    "count": 11,
    "difficulty": 4,
    "attendance": 5,
    "exam": "発表",
    "tags": [
      "演習"
    ],
    "comments": [
      {
        "year": 3,
        "text": "レポートよりテスト中心。過去問を回すのが一番です。"
      }
    ]
  },
  "T24": {
    "stars": 4.5,
    "count": 18,
    "difficulty": 2,
    "attendance": 3,
    "exam": "なし",
    "tags": [
      "英語",
      "テスト"
    ],
    "comments": [
      {
        "year": 4,
        "text": "前提知識がなくても大丈夫。ただし課題は早めに。"
      },
      {
        "year": 3,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      }
    ]
  },
  "T25": {
    "stars": 4.5,
    "count": 18,
    "difficulty": 2,
    "attendance": 2,
    "exam": "レポート",
    "tags": [
      "グループワーク",
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      },
      {
        "year": 3,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      }
    ]
  },
  "T26": {
    "stars": 3.7,
    "count": 10,
    "difficulty": 3,
    "attendance": 2,
    "exam": "レポート",
    "tags": [
      "レポート"
    ],
    "comments": [
      {
        "year": 4,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      },
      {
        "year": 3,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      }
    ]
  },
  "T27": {
    "stars": 4.5,
    "count": 18,
    "difficulty": 2,
    "attendance": 3,
    "exam": "レポート",
    "tags": [
      "少人数",
      "英語"
    ],
    "comments": [
      {
        "year": 4,
        "text": "レポートよりテスト中心。過去問を回すのが一番です。"
      },
      {
        "year": 3,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      }
    ]
  },
  "T28": {
    "stars": 4,
    "count": 13,
    "difficulty": 3,
    "attendance": 4,
    "exam": "筆記試験",
    "tags": [
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      },
      {
        "year": 4,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      }
    ]
  },
  "T29": {
    "stars": 3.4,
    "count": 7,
    "difficulty": 3,
    "attendance": 2,
    "exam": "レポート",
    "tags": [
      "出席重視"
    ],
    "comments": [
      {
        "year": 3,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      }
    ]
  },
  "T30": {
    "stars": 3.6,
    "count": 9,
    "difficulty": 2,
    "attendance": 5,
    "exam": "なし",
    "tags": [
      "演習",
      "楽単"
    ],
    "comments": [
      {
        "year": 3,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      },
      {
        "year": 4,
        "text": "前提知識がなくても大丈夫。ただし課題は早めに。"
      }
    ]
  },
  "P01": {
    "stars": 3.6,
    "count": 9,
    "difficulty": 2,
    "attendance": 3,
    "exam": "なし",
    "tags": [
      "演習",
      "英語"
    ],
    "comments": [
      {
        "year": 3,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      },
      {
        "year": 4,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      }
    ]
  },
  "P02": {
    "stars": 3.8,
    "count": 11,
    "difficulty": 4,
    "attendance": 3,
    "exam": "発表",
    "tags": [
      "楽単"
    ],
    "comments": [
      {
        "year": 3,
        "text": "レポートよりテスト中心。過去問を回すのが一番です。"
      },
      {
        "year": 4,
        "text": "PC教室で演習。出席して手を動かせば単位は取れます。"
      }
    ]
  },
  "P03": {
    "stars": 3,
    "count": 3,
    "difficulty": 2,
    "attendance": 5,
    "exam": "筆記試験",
    "tags": [
      "演習",
      "レポート"
    ],
    "comments": [
      {
        "year": 3,
        "text": "プログラミングの課題が毎週出ます。予習必須ですが力はつきます。"
      },
      {
        "year": 4,
        "text": "グループでシステムを作る回があり、いい経験になりました。"
      }
    ]
  },
  "C01": {
    "stars": 3.3,
    "count": 6,
    "difficulty": 2,
    "attendance": 2,
    "exam": "発表",
    "tags": [
      "レポート"
    ],
    "comments": [
      {
        "year": 4,
        "text": "先生が優しく、質問しやすい雰囲気でした。"
      },
      {
        "year": 3,
        "text": "発表が中心。人前で話す練習になります。"
      }
    ]
  },
  "C02": {
    "stars": 4.2,
    "count": 15,
    "difficulty": 2,
    "attendance": 5,
    "exam": "レポート",
    "tags": [
      "楽単",
      "グループワーク"
    ],
    "comments": [
      {
        "year": 3,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      },
      {
        "year": 4,
        "text": "発表が中心。人前で話す練習になります。"
      }
    ]
  },
  "C03": {
    "stars": 3.3,
    "count": 6,
    "difficulty": 2,
    "attendance": 4,
    "exam": "発表",
    "tags": [
      "グループワーク"
    ],
    "comments": [
      {
        "year": 4,
        "text": "先生が優しく、質問しやすい雰囲気でした。"
      },
      {
        "year": 3,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      }
    ]
  },
  "C04": {
    "stars": 4.7,
    "count": 20,
    "difficulty": 4,
    "attendance": 4,
    "exam": "なし",
    "tags": [
      "グループワーク"
    ],
    "comments": [
      {
        "year": 4,
        "text": "英語でのディスカッションがあります。予習を怠るとつらいです。"
      },
      {
        "year": 3,
        "text": "先生が優しく、質問しやすい雰囲気でした。"
      }
    ]
  },
  "C05": {
    "stars": 3.6,
    "count": 9,
    "difficulty": 2,
    "attendance": 2,
    "exam": "レポート",
    "tags": [
      "テスト",
      "楽単"
    ],
    "comments": [
      {
        "year": 3,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      },
      {
        "year": 4,
        "text": "英語でのディスカッションがあります。予習を怠るとつらいです。"
      }
    ]
  },
  "C06": {
    "stars": 3.6,
    "count": 9,
    "difficulty": 2,
    "attendance": 2,
    "exam": "発表",
    "tags": [
      "出席重視",
      "英語"
    ],
    "comments": [
      {
        "year": 3,
        "text": "国際系はレポートが英語のことも。辞書を忘れずに。"
      },
      {
        "year": 4,
        "text": "発表が中心。人前で話す練習になります。"
      }
    ]
  },
  "C07": {
    "stars": 3.3,
    "count": 6,
    "difficulty": 2,
    "attendance": 5,
    "exam": "発表",
    "tags": [
      "少人数",
      "英語"
    ],
    "comments": [
      {
        "year": 4,
        "text": "国際系はレポートが英語のことも。辞書を忘れずに。"
      },
      {
        "year": 3,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      }
    ]
  },
  "M01": {
    "stars": 3.9,
    "count": 12,
    "difficulty": 2,
    "attendance": 4,
    "exam": "筆記試験",
    "tags": [
      "グループワーク",
      "出席重視"
    ],
    "comments": [
      {
        "year": 4,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      },
      {
        "year": 3,
        "text": "国際系はレポートが英語のことも。辞書を忘れずに。"
      }
    ]
  },
  "M02": {
    "stars": 3.8,
    "count": 11,
    "difficulty": 4,
    "attendance": 5,
    "exam": "レポート",
    "tags": [
      "演習"
    ],
    "comments": [
      {
        "year": 3,
        "text": "先生が優しく、質問しやすい雰囲気でした。"
      },
      {
        "year": 4,
        "text": "発表が中心。人前で話す練習になります。"
      }
    ]
  },
  "M03": {
    "stars": 3.2,
    "count": 5,
    "difficulty": 4,
    "attendance": 2,
    "exam": "レポート",
    "tags": [
      "テスト"
    ],
    "comments": [
      {
        "year": 3,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      },
      {
        "year": 4,
        "text": "英語でのディスカッションがあります。予習を怠るとつらいです。"
      }
    ]
  },
  "M04": {
    "stars": 3.7,
    "count": 10,
    "difficulty": 3,
    "attendance": 2,
    "exam": "レポート",
    "tags": [
      "グループワーク"
    ],
    "comments": [
      {
        "year": 4,
        "text": "国際系はレポートが英語のことも。辞書を忘れずに。"
      },
      {
        "year": 3,
        "text": "英語でのディスカッションがあります。予習を怠るとつらいです。"
      }
    ]
  },
  "M05": {
    "stars": 3.8,
    "count": 11,
    "difficulty": 4,
    "attendance": 5,
    "exam": "発表",
    "tags": [
      "楽単"
    ],
    "comments": [
      {
        "year": 3,
        "text": "英語でのディスカッションがあります。予習を怠るとつらいです。"
      },
      {
        "year": 4,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      }
    ]
  },
  "M06": {
    "stars": 3.5,
    "count": 8,
    "difficulty": 4,
    "attendance": 5,
    "exam": "発表",
    "tags": [
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "国際系はレポートが英語のことも。辞書を忘れずに。"
      },
      {
        "year": 3,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      }
    ]
  },
  "D01": {
    "stars": 4.3,
    "count": 16,
    "difficulty": 3,
    "attendance": 2,
    "exam": "筆記試験",
    "tags": [
      "レポート"
    ],
    "comments": [
      {
        "year": 4,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      }
    ]
  },
  "D02": {
    "stars": 3.7,
    "count": 10,
    "difficulty": 3,
    "attendance": 4,
    "exam": "なし",
    "tags": [
      "レポート"
    ],
    "comments": [
      {
        "year": 4,
        "text": "国際系はレポートが英語のことも。辞書を忘れずに。"
      },
      {
        "year": 3,
        "text": "先生が優しく、質問しやすい雰囲気でした。"
      }
    ]
  },
  "D03": {
    "stars": 4.1,
    "count": 14,
    "difficulty": 4,
    "attendance": 3,
    "exam": "小テスト",
    "tags": [
      "少人数"
    ],
    "comments": [
      {
        "year": 4,
        "text": "先生が優しく、質問しやすい雰囲気でした。"
      }
    ]
  },
  "D04": {
    "stars": 3.3,
    "count": 6,
    "difficulty": 2,
    "attendance": 3,
    "exam": "筆記試験",
    "tags": [
      "少人数",
      "レポート"
    ],
    "comments": [
      {
        "year": 4,
        "text": "国際系はレポートが英語のことも。辞書を忘れずに。"
      },
      {
        "year": 3,
        "text": "語学系は出席が命。毎回出れば単位は来ます。"
      }
    ]
  }
};
