export const SUPPORTED_LOCALES = ["ja", "en", "de"] as const;
export type Locale = (typeof SUPPORTED_LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "ja";

export const INTL_LOCALE: Record<Locale, string> = {
  ja: "ja-JP",
  en: "en-US",
  de: "de-DE",
};

export interface Dictionary {
  appName: string;
  appDescription: string;
  common: {
    loading: string;
    cancel: string;
    edit: string;
    delete: string;
    save: string;
    add: string;
    close: string;
    logout: string;
    saving: string;
  };
  nav: {
    dashboard: string;
    subscriptions: string;
    import: string;
    history: string;
  };
  login: {
    title: string;
    subtitle: string;
    passwordLabel: string;
    submit: string;
    submitting: string;
    errorInvalidPassword: string;
    errorRateLimited: string;
    errorGeneric: string;
  };
  dashboard: {
    empty: string;
    multiCurrencyNote: (subCount: number, currencyCount: number) => string;
    monthlyTotal: string;
    yearlyTotal: string;
    subscriptionCount: (n: number) => string;
    categoryBreakdown: string;
    perSubscription: string;
    perMonthSuffix: string;
    noData: string;
    uncategorized: string;
  };
  billingCycle: {
    monthly: string;
    yearly: string;
    perMonth: string;
    perYear: string;
  };
  subscriptionsPage: {
    title: string;
    addButton: string;
    closeButton: string;
    loading: string;
    empty: string;
    deleteConfirm: string;
    monthlyEquivalent: string;
    nextBilling: string;
    cancelNow: string;
    noCancelUrl: string;
  };
  form: {
    validationError: string;
    name: string;
    category: string;
    categoryPlaceholder: string;
    price: string;
    currency: string;
    billingCycle: string;
    nextBillingDate: string;
    cancelUrl: string;
    cancelUrlPlaceholder: string;
    memo: string;
  };
  recommend: {
    researching: string;
    researchAgain: string;
    researchNew: string;
    showPrevious: string;
    sources: string;
    researchedAt: string;
    errorMissingKey: string;
    errorAuth: string;
    errorRateLimited: string;
    errorApi: string;
    errorNetwork: string;
  };
  importPage: {
    title: string;
    formatTitle: string;
    formatDirect: string;
    formatStatement: string;
    selectFile: string;
    processing: string;
    errorDetect: string;
    errorRead: string;
    successAdded: (n: number) => string;
    modeDirect: string;
    modeStatement: string;
    occurrences: (n: number, confidence: string) => string;
    confidenceHigh: string;
    confidenceMedium: string;
    confirmButton: (n: number) => string;
  };
  historyPage: {
    title: string;
    thisMonth: string;
    lastMonth: string;
    delta: string;
    yearlyForecast: string;
    yearlyForecastNote: (monthsObserved: number) => string;
    trendTitle: string;
    subscriptionLabel: string;
    oneTimeLabel: string;
    addPurchase: string;
    closeButton: string;
    listTitle: string;
    empty: string;
    deleteConfirm: string;
    purchaseName: string;
    purchaseDate: string;
    categoryPlaceholder: string;
    kindSubscription: string;
    kindOneTime: string;
  };
  diagnosis: {
    title: string;
    duplicateIntro: (count: number) => string;
    potentialSavings: string;
    unreviewedIntro: (count: number) => string;
    goReview: string;
  };
}

export const dictionaries: Record<Locale, Dictionary> = {
  ja: {
    appName: "サブスク管理",
    appDescription: "サブスクリプションの支出を可視化し、低コストな代替案を提案するツール",
    common: {
      loading: "読み込み中...",
      cancel: "キャンセル",
      edit: "編集",
      delete: "削除",
      save: "保存",
      add: "追加",
      close: "閉じる",
      logout: "ログアウト",
      saving: "保存中...",
    },
    nav: {
      dashboard: "ダッシュボード",
      subscriptions: "サブスク管理",
      import: "CSVインポート",
      history: "支出履歴",
    },
    login: {
      title: "ログイン",
      subtitle: "パスワードを入力してください",
      passwordLabel: "パスワード",
      submit: "ログイン",
      submitting: "確認中...",
      errorInvalidPassword: "パスワードが正しくありません。",
      errorRateLimited: "試行回数が多すぎます。しばらく待ってから再試行してください。",
      errorGeneric: "ログインに失敗しました。",
    },
    dashboard: {
      empty: "まだサブスクが登録されていません。「サブスク管理」から追加するか、「CSVインポート」から取り込んでください。",
      multiCurrencyNote: (subCount, currencyCount) =>
        `登録サブスク ${subCount} 件(${currencyCount} 通貨)。通貨をまたいだ合算はできないため、通貨ごとに表示しています。`,
      monthlyTotal: "月額合計",
      yearlyTotal: "年額換算合計",
      subscriptionCount: (n) => `登録サブスク ${n} 件`,
      categoryBreakdown: "カテゴリ別 月額内訳",
      perSubscription: "サブスクごとの月額(高い順)",
      perMonthSuffix: "/ 月",
      noData: "データがありません。",
      uncategorized: "未分類",
    },
    billingCycle: {
      monthly: "毎月",
      yearly: "毎年",
      perMonth: "月",
      perYear: "年",
    },
    subscriptionsPage: {
      title: "サブスク管理",
      addButton: "＋ サブスクを追加",
      closeButton: "閉じる",
      loading: "読み込み中...",
      empty: "まだサブスクが登録されていません。",
      deleteConfirm: "このサブスクを削除しますか？",
      monthlyEquivalent: "月額換算",
      nextBilling: "次回請求",
      cancelNow: "今すぐ解約する",
      noCancelUrl: "解約ページURL未設定(「編集」から追加すると、ここにワンクリック解約ボタンが出ます)",
    },
    form: {
      validationError: "サービス名と正しい料金を入力してください。",
      name: "サービス名",
      category: "カテゴリ",
      categoryPlaceholder: "動画配信 など",
      price: "料金",
      currency: "通貨",
      billingCycle: "支払い周期",
      nextBillingDate: "次回請求日(任意)",
      cancelUrl: "解約ページURL(任意)",
      cancelUrlPlaceholder: "https://apps.apple.com/account/subscriptions など",
      memo: "メモ(任意)",
    },
    recommend: {
      researching: "AIが調査中...",
      researchAgain: "代替案を再調査 (AI)",
      researchNew: "低コストな代替案を調べる (AI)",
      showPrevious: "前回の結果を表示",
      sources: "出典",
      researchedAt: "調査日時",
      errorMissingKey: "ANTHROPIC_API_KEY が設定されていません。.env.local に設定してください。",
      errorAuth: "APIキーが無効です。",
      errorRateLimited: "レート制限中です。少し待って再試行してください。",
      errorApi: "調査に失敗しました。",
      errorNetwork: "通信エラーが発生しました。",
    },
    importPage: {
      title: "CSVインポート",
      formatTitle: "対応フォーマット",
      formatDirect: "サブスク一覧CSV: 列に name / price / cycle(billing_cycle) を含む(category は任意)",
      formatStatement:
        "クレジットカード明細CSV: 列に date / description(店舗名など) / amount を含む — 定期的に同額の支払いを自動検出します",
      selectFile: "CSVファイルを選択",
      processing: "処理中...",
      errorDetect: "サブスクらしきデータを検出できませんでした。列名やフォーマットを確認してください。",
      errorRead: "CSVの読み込みに失敗しました。",
      successAdded: (n) => `${n} 件のサブスクを追加しました。`,
      modeDirect: "サブスク一覧として読み込みました。登録する項目を選んでください。",
      modeStatement: "明細から定期支払いらしき項目を検出しました。登録する項目を選んでください。",
      occurrences: (n, confidence) => `明細で${n}回検出(確度: ${confidence})`,
      confidenceHigh: "高",
      confidenceMedium: "中",
      confirmButton: (n) => `選択した ${n} 件を登録する`,
    },
    historyPage: {
      title: "支出履歴",
      thisMonth: "今月の支出",
      lastMonth: "先月の支出",
      delta: "先月比",
      yearlyForecast: "年間予想(現状維持の場合)",
      yearlyForecastNote: (monthsObserved) =>
        monthsObserved > 0
          ? `サブスクの年額換算 + 直近${monthsObserved}ヶ月の単発購入の平均×12ヶ月で計算`
          : "サブスクの年額換算のみ(単発購入の記録がまだないため)",
      trendTitle: "月別の支出推移",
      subscriptionLabel: "サブスク",
      oneTimeLabel: "単発購入",
      addPurchase: "＋ 支出を記録",
      closeButton: "閉じる",
      listTitle: "履歴一覧",
      empty: "まだ記録がありません。サブスクの支払日が来るか、下のボタンから単発購入を記録すると表示されます。",
      deleteConfirm: "この記録を削除しますか？",
      purchaseName: "内容",
      purchaseDate: "購入日",
      categoryPlaceholder: "ゲーム課金 など",
      kindSubscription: "サブスク",
      kindOneTime: "単発",
    },
    diagnosis: {
      title: "見直しポイント",
      duplicateIntro: (count) => `${count} 個のカテゴリで重複が見つかりました。統合すると節約できます。`,
      potentialSavings: "統合した場合の節約額(月額)",
      unreviewedIntro: (count) => `${count} 件のサブスクがまだAIレビューされていません。`,
      goReview: "サブスク管理でレビューする",
    },
  },
  en: {
    appName: "Subscription Manager",
    appDescription: "Visualize your subscription spending and find lower-cost alternatives",
    common: {
      loading: "Loading...",
      cancel: "Cancel",
      edit: "Edit",
      delete: "Delete",
      save: "Save",
      add: "Add",
      close: "Close",
      logout: "Log out",
      saving: "Saving...",
    },
    nav: {
      dashboard: "Dashboard",
      subscriptions: "Subscriptions",
      import: "CSV Import",
      history: "History",
    },
    login: {
      title: "Log in",
      subtitle: "Enter your password",
      passwordLabel: "Password",
      submit: "Log in",
      submitting: "Checking...",
      errorInvalidPassword: "Incorrect password.",
      errorRateLimited: "Too many attempts. Please wait and try again.",
      errorGeneric: "Login failed.",
    },
    dashboard: {
      empty: 'No subscriptions yet. Add one from "Subscriptions" or import from "CSV Import".',
      multiCurrencyNote: (subCount, currencyCount) =>
        `${subCount} subscription(s) across ${currencyCount} currencies. Totals can't be combined across currencies, so each is shown separately.`,
      monthlyTotal: "Monthly total",
      yearlyTotal: "Yearly total",
      subscriptionCount: (n) => `${n} subscription(s)`,
      categoryBreakdown: "Monthly spend by category",
      perSubscription: "Monthly spend per subscription (highest first)",
      perMonthSuffix: "/ mo",
      noData: "No data.",
      uncategorized: "Uncategorized",
    },
    billingCycle: {
      monthly: "Monthly",
      yearly: "Yearly",
      perMonth: "mo",
      perYear: "yr",
    },
    subscriptionsPage: {
      title: "Subscriptions",
      addButton: "+ Add subscription",
      closeButton: "Close",
      loading: "Loading...",
      empty: "No subscriptions yet.",
      deleteConfirm: "Delete this subscription?",
      monthlyEquivalent: "Monthly equivalent",
      nextBilling: "Next billing",
      cancelNow: "Cancel now",
      noCancelUrl: 'No cancellation link set (add one via "Edit" to get a one-click cancel button here).',
    },
    form: {
      validationError: "Please enter a service name and a valid price.",
      name: "Service name",
      category: "Category",
      categoryPlaceholder: "e.g. Streaming",
      price: "Price",
      currency: "Currency",
      billingCycle: "Billing cycle",
      nextBillingDate: "Next billing date (optional)",
      cancelUrl: "Cancellation page URL (optional)",
      cancelUrlPlaceholder: "e.g. https://apps.apple.com/account/subscriptions",
      memo: "Memo (optional)",
    },
    recommend: {
      researching: "AI researching...",
      researchAgain: "Research alternatives again (AI)",
      researchNew: "Find lower-cost alternatives (AI)",
      showPrevious: "Show previous result",
      sources: "Sources",
      researchedAt: "Researched at",
      errorMissingKey: "ANTHROPIC_API_KEY is not set. Add it to .env.local.",
      errorAuth: "The API key is invalid.",
      errorRateLimited: "Rate limited. Please wait and try again.",
      errorApi: "Research failed.",
      errorNetwork: "A network error occurred.",
    },
    importPage: {
      title: "CSV Import",
      formatTitle: "Supported formats",
      formatDirect: "Subscription list CSV: columns for name / price / cycle (billing_cycle); category is optional",
      formatStatement:
        "Credit card statement CSV: columns for date / description (merchant) / amount — recurring charges are detected automatically",
      selectFile: "Choose CSV file",
      processing: "Processing...",
      errorDetect: "Couldn't detect subscription-like data. Please check the column names and format.",
      errorRead: "Failed to read the CSV file.",
      successAdded: (n) => `Added ${n} subscription(s).`,
      modeDirect: "Loaded as a subscription list. Select which items to add.",
      modeStatement: "Detected recurring charges in the statement. Select which items to add.",
      occurrences: (n, confidence) => `Found ${n} times in the statement (confidence: ${confidence})`,
      confidenceHigh: "high",
      confidenceMedium: "medium",
      confirmButton: (n) => `Add selected (${n})`,
    },
    historyPage: {
      title: "Spending history",
      thisMonth: "This month's spend",
      lastMonth: "Last month's spend",
      delta: "vs last month",
      yearlyForecast: "Yearly forecast (if unchanged)",
      yearlyForecastNote: (monthsObserved) =>
        monthsObserved > 0
          ? `Recurring yearly total + average one-time spend over the last ${monthsObserved} month(s) × 12`
          : "Recurring yearly total only (no one-time purchases recorded yet)",
      trendTitle: "Monthly spending trend",
      subscriptionLabel: "Subscriptions",
      oneTimeLabel: "One-time",
      addPurchase: "+ Record a purchase",
      closeButton: "Close",
      listTitle: "History",
      empty: "No records yet. This fills in as subscription payments come due, or you can log a one-time purchase below.",
      deleteConfirm: "Delete this record?",
      purchaseName: "Item",
      purchaseDate: "Date",
      categoryPlaceholder: "e.g. In-app purchase",
      kindSubscription: "Subscription",
      kindOneTime: "One-time",
    },
    diagnosis: {
      title: "Things to review",
      duplicateIntro: (count) => `Found overlap in ${count} categor${count === 1 ? "y" : "ies"}. Consolidating could save money.`,
      potentialSavings: "Potential monthly savings if consolidated",
      unreviewedIntro: (count) => `${count} subscription(s) haven't been AI-reviewed yet.`,
      goReview: "Review in Subscriptions",
    },
  },
  de: {
    appName: "Abo-Verwaltung",
    appDescription: "Behalte deine Abo-Ausgaben im Blick und finde günstigere Alternativen",
    common: {
      loading: "Wird geladen...",
      cancel: "Abbrechen",
      edit: "Bearbeiten",
      delete: "Löschen",
      save: "Speichern",
      add: "Hinzufügen",
      close: "Schließen",
      logout: "Abmelden",
      saving: "Wird gespeichert...",
    },
    nav: {
      dashboard: "Dashboard",
      subscriptions: "Abonnements",
      import: "CSV-Import",
      history: "Verlauf",
    },
    login: {
      title: "Anmelden",
      subtitle: "Bitte Passwort eingeben",
      passwordLabel: "Passwort",
      submit: "Anmelden",
      submitting: "Wird geprüft...",
      errorInvalidPassword: "Falsches Passwort.",
      errorRateLimited: "Zu viele Versuche. Bitte warte und versuche es erneut.",
      errorGeneric: "Anmeldung fehlgeschlagen.",
    },
    dashboard: {
      empty: 'Noch keine Abos erfasst. Füge eines unter "Abonnements" hinzu oder importiere per "CSV-Import".',
      multiCurrencyNote: (subCount, currencyCount) =>
        `${subCount} Abo(s) in ${currencyCount} Währungen. Da Summen nicht über Währungen hinweg addiert werden können, wird jede Währung separat angezeigt.`,
      monthlyTotal: "Monatliche Gesamtkosten",
      yearlyTotal: "Jährliche Gesamtkosten",
      subscriptionCount: (n) => `${n} Abo(s)`,
      categoryBreakdown: "Monatliche Kosten nach Kategorie",
      perSubscription: "Monatliche Kosten pro Abo (absteigend)",
      perMonthSuffix: "/ Mon.",
      noData: "Keine Daten.",
      uncategorized: "Ohne Kategorie",
    },
    billingCycle: {
      monthly: "Monatlich",
      yearly: "Jährlich",
      perMonth: "Mon.",
      perYear: "Jahr",
    },
    subscriptionsPage: {
      title: "Abonnements",
      addButton: "+ Abo hinzufügen",
      closeButton: "Schließen",
      loading: "Wird geladen...",
      empty: "Noch keine Abos erfasst.",
      deleteConfirm: "Dieses Abo wirklich löschen?",
      monthlyEquivalent: "Monatlich entspricht",
      nextBilling: "Nächste Abbuchung",
      cancelNow: "Jetzt kündigen",
      noCancelUrl: 'Kein Kündigungslink hinterlegt (unter "Bearbeiten" hinzufügen für einen Ein-Klick-Button).',
    },
    form: {
      validationError: "Bitte gib einen Namen und einen gültigen Preis ein.",
      name: "Name",
      category: "Kategorie",
      categoryPlaceholder: "z. B. Streaming",
      price: "Preis",
      currency: "Währung",
      billingCycle: "Abrechnungszeitraum",
      nextBillingDate: "Nächste Abbuchung (optional)",
      cancelUrl: "Kündigungsseite URL (optional)",
      cancelUrlPlaceholder: "z. B. https://apps.apple.com/account/subscriptions",
      memo: "Notiz (optional)",
    },
    recommend: {
      researching: "KI recherchiert...",
      researchAgain: "Alternativen erneut recherchieren (KI)",
      researchNew: "Günstigere Alternativen finden (KI)",
      showPrevious: "Letztes Ergebnis anzeigen",
      sources: "Quellen",
      researchedAt: "Recherchiert am",
      errorMissingKey: "ANTHROPIC_API_KEY ist nicht gesetzt. Bitte in .env.local eintragen.",
      errorAuth: "Der API-Schlüssel ist ungültig.",
      errorRateLimited: "Ratenlimit erreicht. Bitte warte und versuche es erneut.",
      errorApi: "Recherche fehlgeschlagen.",
      errorNetwork: "Ein Netzwerkfehler ist aufgetreten.",
    },
    importPage: {
      title: "CSV-Import",
      formatTitle: "Unterstützte Formate",
      formatDirect: "Abo-Liste CSV: Spalten für name / price / cycle (billing_cycle); category optional",
      formatStatement:
        "Kreditkartenabrechnung CSV: Spalten für date / description (Händler) / amount — wiederkehrende Zahlungen werden automatisch erkannt",
      selectFile: "CSV-Datei auswählen",
      processing: "Wird verarbeitet...",
      errorDetect: "Keine abo-ähnlichen Daten gefunden. Bitte Spaltennamen und Format prüfen.",
      errorRead: "CSV-Datei konnte nicht gelesen werden.",
      successAdded: (n) => `${n} Abo(s) hinzugefügt.`,
      modeDirect: "Als Abo-Liste geladen. Wähle aus, was hinzugefügt werden soll.",
      modeStatement: "Wiederkehrende Zahlungen in der Abrechnung erkannt. Wähle aus, was hinzugefügt werden soll.",
      occurrences: (n, confidence) => `${n}× in der Abrechnung gefunden (Sicherheit: ${confidence})`,
      confidenceHigh: "hoch",
      confidenceMedium: "mittel",
      confirmButton: (n) => `${n} ausgewählte hinzufügen`,
    },
    historyPage: {
      title: "Ausgabenverlauf",
      thisMonth: "Ausgaben diesen Monat",
      lastMonth: "Ausgaben letzten Monat",
      delta: "im Vergleich zum Vormonat",
      yearlyForecast: "Jahresprognose (bei unveränderter Fortführung)",
      yearlyForecastNote: (monthsObserved) =>
        monthsObserved > 0
          ? `Jährliche Abo-Kosten + Durchschnitt der Einzelkäufe der letzten ${monthsObserved} Monat(e) × 12`
          : "Nur jährliche Abo-Kosten (noch keine Einzelkäufe erfasst)",
      trendTitle: "Monatlicher Ausgabenverlauf",
      subscriptionLabel: "Abos",
      oneTimeLabel: "Einzelkauf",
      addPurchase: "+ Kauf erfassen",
      closeButton: "Schließen",
      listTitle: "Verlauf",
      empty: "Noch keine Einträge. Diese füllen sich, sobald Abo-Zahlungen fällig werden, oder du erfasst unten einen Einzelkauf.",
      deleteConfirm: "Diesen Eintrag wirklich löschen?",
      purchaseName: "Beschreibung",
      purchaseDate: "Datum",
      categoryPlaceholder: "z. B. In-App-Kauf",
      kindSubscription: "Abo",
      kindOneTime: "Einzelkauf",
    },
    diagnosis: {
      title: "Verbesserungspotenzial",
      duplicateIntro: (count) => `Überschneidungen in ${count} Kategorie(n) gefunden. Konsolidieren könnte Geld sparen.`,
      potentialSavings: "Mögliche monatliche Ersparnis bei Konsolidierung",
      unreviewedIntro: (count) => `${count} Abo(s) wurden noch nicht von der KI geprüft.`,
      goReview: "Unter Abonnements prüfen",
    },
  },
};
