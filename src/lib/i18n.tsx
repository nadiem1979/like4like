import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

export type Lang = 'en' | 'ar';

type Dict = Record<string, string>;

const en: Dict = {
  // App / Shell
  'app.name': 'Like4Like',
  'app.tagline': 'Community Exchange',
  'nav.dashboard': 'Dashboard',
  'nav.pages': 'Manage My Pages',
  'nav.earn': 'Free Credits',
  'nav.buy': 'Buy Credits',
  'nav.referrals': 'Referrals',
  'nav.history': 'Credit History',
  'shell.yourBalance': 'Your Balance',
  'shell.credits': 'credits',
  'shell.logOut': 'Log Out',
  'shell.user': 'User',
  'shell.toggleMenu': 'Toggle menu',

  // Auth
  'auth.subtitle': 'Community-Based Social Media Exchange',
  'auth.signUp': 'Sign Up',
  'auth.logIn': 'Log In',
  'auth.email': 'Email',
  'auth.password': 'Password',
  'auth.emailPlaceholder': 'you@example.com',
  'auth.createAccount': 'Create Account',
  'auth.enterEmailPassword': 'Please enter your email and password.',
  'auth.passwordMin': 'Password must be at least 6 characters.',
  'auth.somethingWrong': 'Something went wrong.',
  'auth.signupBonus': 'New accounts receive a 30 credit startup bonus.',
  'auth.communityGuidelines': 'By continuing you agree to our community guidelines.',

  // Dashboard
  'dash.yourCreditBalance': 'Your Credit Balance',
  'dash.earnCredits': 'Earn Credits',
  'dash.addPage': 'Add Page',
  'dash.activePages': 'Active Pages',
  'dash.totalHits': 'Total Hits',
  'dash.totalPages': 'Total Pages',
  'dash.creditsSpent': 'Credits Spent',
  'dash.yourPages': 'Your Pages',
  'dash.viewAll': 'View all',
  'dash.noPages': 'No pages yet. Add one to start promoting.',
  'dash.recentActivity': 'Recent Activity',
  'dash.noActivity': 'No activity yet. Earn credits to get started.',
  'dash.platformBreakdown': 'Platform Breakdown',
  'dash.active': 'Active',
  'dash.paused': 'Paused',
  'dash.hits': 'hits',

  // Manage Pages
  'pages.totalPages': 'Total Pages',
  'pages.activePages': 'Active Pages',
  'pages.totalHits': 'Total Hits',
  'pages.creditsSpent': 'Credits Spent',
  'pages.searchPages': 'Search pages...',
  'pages.allPlatforms': 'All Platforms',
  'pages.addPage': 'Add Page',
  'pages.editPage': 'Edit Page',
  'pages.addNewPage': 'Add New Page',
  'pages.platform': 'Platform',
  'pages.actionType': 'Action Type',
  'pages.pageTitle': 'Page Title',
  'pages.pageUrl': 'Page URL',
  'pages.cpc': 'CPC',
  'pages.totalLimit': 'Total Limit',
  'pages.dailyLimit': 'Daily Limit',
  'pages.cpcHint': 'CPC = credits deducted per hit. Limits cap total and daily spend. Set 0 for unlimited.',
  'pages.cancel': 'Cancel',
  'pages.saveChanges': 'Save Changes',
  'pages.titleUrlRequired': 'Title and URL are required.',
  'pages.cpcMin': 'CPC must be at least 1 credit.',
  'pages.failedSave': 'Failed to save page.',
  'pages.deleteConfirm': 'Delete "{title}"? This cannot be undone.',
  'pages.noHitRegistered': 'No hit registered (limit reached, paused, or insufficient credits).',
  'pages.active': 'Active',
  'pages.paused': 'Paused',
  'pages.action': 'Action',
  'pages.hits': 'Hits',
  'pages.spent': 'Spent',
  'pages.totalLimitLabel': 'Total limit',
  'pages.simulateHit': 'Simulate Hit',
  'pages.noPagesMatch': 'No pages match your filters',
  'pages.noPagesYet': 'No pages yet',
  'pages.tryDifferent': 'Try a different search or platform.',
  'pages.addFirstPage': 'Add your first social media page to start receiving engagement.',
  'pages.addYourFirstPage': 'Add Your First Page',
  'pages.edit': 'Edit',
  'pages.delete': 'Delete',
  'pages.pause': 'Pause',
  'pages.activate': 'Activate',

  // Earn Credits
  'earn.title': 'Earn Free Credits',
  'earn.subtitle': 'Like, follow, subscribe, view or share other members\' pages to earn credits. Spend credits to promote your own pages.',
  'earn.categories': 'Categories',
  'earn.tasks': 'tasks',
  'earn.available': 'available',
  'earn.task': 'task',
  'earn.tasksCount': 'tasks',
  'earn.earnCreditsEach': 'credits each',
  'earn.didYouComplete': 'Did you complete the {action}?',
  'earn.confirm': 'Confirm',
  'earn.forCredits': 'for Credits',
  'earn.noTasks': 'No tasks available right now',
  'earn.noTasksDesc': 'Other community members haven\'t added active pages yet. Add your own pages, then come back here — once others join, their pages will appear as earn tasks.',
  'earn.selectCategory': 'Select a category to view tasks.',
  'earn.creditsEarned': '+{n} credits earned!',

  // Buy Credits
  'buy.title': 'Buy Credits with USDT (TRC20)',
  'buy.subtitle': 'Send USDT to the wallet below, then submit your transaction hash. Credits are added after your payment is verified.',
  'buy.usdtWallet': 'USDT TRC20 Wallet',
  'buy.copy': 'Copy',
  'buy.copied': 'Copied',
  'buy.networkWarning': 'Only send USDT on the TRC20 (Tron) network. Sending other coins or networks may result in permanent loss.',
  'buy.choosePackage': 'Choose a Package',
  'buy.popular': 'Popular',
  'buy.submitPayment': 'Submit Your Payment',
  'buy.youAreBuying': 'You are buying',
  'buy.credits': 'credits',
  'buy.txHash': 'Transaction Hash (TXID)',
  'buy.txHashPlaceholder': 'Paste your USDT transaction hash',
  'buy.message': 'Message (optional)',
  'buy.messagePlaceholder': 'Any note for the team...',
  'buy.pasteTxHash': 'Please paste your USDT transaction hash.',
  'buy.submitOrder': 'Submit Order',
  'buy.contactUs': 'Contact us to confirm payment',
  'buy.orderSubmitted': 'Order submitted! We will verify your payment and add credits shortly.',
  'buy.failedSubmit': 'Failed to submit order.',
  'buy.yourOrders': 'Your Orders',
  'buy.total': 'total',
  'buy.noOrders': 'No orders yet. Submit your first payment to buy credits.',
  'buy.howItWorks': 'How it works',
  'buy.step1': 'Copy the USDT TRC20 wallet address above.',
  'buy.step2': 'Send the exact USDT amount for your chosen package.',
  'buy.step3': 'Paste the transaction hash and submit the order.',
  'buy.step4': 'Credits are added to your account after verification.',
  'buy.statusPending': 'pending',
  'buy.statusApproved': 'approved',
  'buy.statusRejected': 'rejected',

  // Referrals
  'ref.title': 'Refer Friends, Earn Credits',
  'ref.subtitle': 'Share your referral link. You earn 50 credits for every friend who signs up — they get a 20 credit bonus too.',
  'ref.totalReferrals': 'Total Referrals',
  'ref.creditsEarned': 'Credits Earned',
  'ref.perReferral': 'Per Referral',
  'ref.yourReferralLink': 'Your Referral Link',
  'ref.referralCode': 'Referral Code',
  'ref.referralLink': 'Referral Link',
  'ref.shareReferralLink': 'Share Referral Link',
  'ref.howItWorks': 'How Referrals Work',
  'ref.step1Title': 'Share your link',
  'ref.step1Desc': 'Send your referral link to friends or post it on social media.',
  'ref.step2Title': 'Friend signs up',
  'ref.step2Desc': 'They create an account using your referral link and get 20 bonus credits.',
  'ref.step3Title': 'You earn 50 credits',
  'ref.step3Desc': 'Once they join, 50 credits are added to your balance automatically.',
  'ref.peopleReferred': 'People You Referred',
  'ref.joined': 'joined',
  'ref.noReferrals': 'No referrals yet. Share your link to start earning.',
  'ref.referredUser': 'Referred user',
  'ref.previewLink': 'Preview your referral link',

  // Credit History
  'history.netCredits': 'Net Credits',
  'history.earned': 'Earned',
  'history.spent': 'Spent',
  'history.creditHistory': 'Credit History',
  'history.noTransactions': 'No transactions yet.',

  // Admin
  'nav.admin': 'Admin Panel',
  'admin.title': 'Admin Control Panel',
  'admin.subtitle': 'Monitor clicks, credit pool, and approve purchases',
  'admin.creditPool': 'Credit Pool',
  'admin.availableCredits': 'Available Credits',
  'admin.totalClicks': 'Total Clicks',
  'admin.collected': 'Collected',
  'admin.distributed': 'Distributed',
  'admin.totalUsers': 'Total Users',
  'admin.totalPages': 'Total Pages',
  'admin.activePages': 'Active Pages',
  'admin.pendingOrders': 'Pending Orders',
  'admin.totalHits': 'Total Hits',
  'admin.purchaseOrders': 'Purchase Orders',
  'admin.buyer': 'Buyer',
  'admin.credits': 'Credits',
  'admin.price': 'Price',
  'admin.txHash': 'TX Hash',
  'admin.status': 'Status',
  'admin.date': 'Date',
  'admin.action': 'Action',
  'admin.approve': 'Approve',
  'admin.reject': 'Reject',
  'admin.approved': 'Approved',
  'admin.rejected': 'Rejected',
  'admin.pending': 'Pending',
  'admin.noOrders': 'No purchase orders yet.',
  'admin.allPages': 'All Pages',
  'admin.owner': 'Owner',
  'admin.platform': 'Platform',
  'admin.actionType': 'Action',
  'admin.title2': 'Title',
  'admin.hits': 'Hits',
  'admin.spent': 'Spent',
  'admin.allUsers': 'All Users',
  'admin.email': 'Email',
  'admin.balance': 'Balance',
  'admin.role': 'Role',
  'admin.admin': 'Admin',
  'admin.member': 'Member',
  'admin.joined': 'Joined',
  'admin.noAccess': 'You do not have admin access.',
  'admin.insufficientPool': 'Not enough credits in pool to approve this order.',
  'admin.approveConfirm': 'Approve this order? {n} credits will be added to the buyer.',
  'admin.rejectConfirm': 'Reject this purchase order?',
  'admin.poolBalance': 'Pool Balance',
  'admin.onePerClick': '1 credit per click',

  // Platforms
  'platform.facebook': 'Facebook',
  'platform.instagram': 'Instagram',
  'platform.youtube': 'YouTube',
  'platform.twitter': 'Twitter / X',
  'platform.tiktok': 'TikTok',
  'platform.soundcloud': 'SoundCloud',
  'platform.website': 'Website',

  // Actions
  'action.likes': 'Likes',
  'action.followers': 'Followers',
  'action.subscribers': 'Subscribers',
  'action.views': 'Views',
  'action.shares': 'Shares',
  'action.retweets': 'Retweets',
  'action.hits': 'Hits',
};

const ar: Dict = {
  // App / Shell
  'app.name': 'لايك فور لايك',
  'app.tagline': 'تبادل مجتمعي',
  'nav.dashboard': 'لوحة التحكم',
  'nav.pages': 'إدارة صفحاتي',
  'nav.earn': 'نقاط مجانية',
  'nav.buy': 'شراء نقاط',
  'nav.referrals': 'الإحالات',
  'nav.history': 'سجل النقاط',
  'shell.yourBalance': 'رصيدك',
  'shell.credits': 'نقطة',
  'shell.logOut': 'تسجيل الخروج',
  'shell.user': 'المستخدم',
  'shell.toggleMenu': 'القائمة',

  // Auth
  'auth.subtitle': 'منصة تبادل اجتماعي مجتمعية',
  'auth.signUp': 'إنشاء حساب',
  'auth.logIn': 'تسجيل الدخول',
  'auth.email': 'البريد الإلكتروني',
  'auth.password': 'كلمة المرور',
  'auth.emailPlaceholder': 'you@example.com',
  'auth.createAccount': 'إنشاء حساب',
  'auth.enterEmailPassword': 'يرجى إدخال البريد الإلكتروني وكلمة المرور.',
  'auth.passwordMin': 'كلمة المرور يجب أن تكون 6 أحرف على الأقل.',
  'auth.somethingWrong': 'حدث خطأ ما.',
  'auth.signupBonus': 'الحسابات الجديدة تحصل على 30 نقطة مجانية عند التسجيل.',
  'auth.communityGuidelines': 'بالمتابعة فإنك توافق على إرشادات المجتمع.',

  // Dashboard
  'dash.yourCreditBalance': 'رصيد النقاط الخاص بك',
  'dash.earnCredits': 'اكسب نقاط',
  'dash.addPage': 'إضافة صفحة',
  'dash.activePages': 'الصفحات النشطة',
  'dash.totalHits': 'إجمالي الزيارات',
  'dash.totalPages': 'إجمالي الصفحات',
  'dash.creditsSpent': 'النقاط المستهلكة',
  'dash.yourPages': 'صفحاتك',
  'dash.viewAll': 'عرض الكل',
  'dash.noPages': 'لا توجد صفحات بعد. أضف صفحة لبدء الترويج.',
  'dash.recentActivity': 'النشاط الأخير',
  'dash.noActivity': 'لا يوجد نشاط بعد. اكسب نقاط للبدء.',
  'dash.platformBreakdown': 'توزيع المنصات',
  'dash.active': 'نشط',
  'dash.paused': 'متوقف',
  'dash.hits': 'زيارة',

  // Manage Pages
  'pages.totalPages': 'إجمالي الصفحات',
  'pages.activePages': 'الصفحات النشطة',
  'pages.totalHits': 'إجمالي الزيارات',
  'pages.creditsSpent': 'النقاط المستهلكة',
  'pages.searchPages': 'ابحث في الصفحات...',
  'pages.allPlatforms': 'كل المنصات',
  'pages.addPage': 'إضافة صفحة',
  'pages.editPage': 'تعديل الصفحة',
  'pages.addNewPage': 'إضافة صفحة جديدة',
  'pages.platform': 'المنصة',
  'pages.actionType': 'نوع الإجراء',
  'pages.pageTitle': 'عنوان الصفحة',
  'pages.pageUrl': 'رابط الصفحة',
  'pages.cpc': 'تكلفة النقطة',
  'pages.totalLimit': 'الحد الإجمالي',
  'pages.dailyLimit': 'الحد اليومي',
  'pages.cpcHint': 'تكلفة النقطة = النقاط المخصومة لكل زيارة. الحدود تحدد الإنفاق الإجمالي واليومي. ضع 0 لغير محدود.',
  'pages.cancel': 'إلغاء',
  'pages.saveChanges': 'حفظ التغييرات',
  'pages.titleUrlRequired': 'العنوان والرابط مطلوبان.',
  'pages.cpcMin': 'تكلفة النقطة يجب أن تكون 1 على الأقل.',
  'pages.failedSave': 'فشل حفظ الصفحة.',
  'pages.deleteConfirm': 'حذف "{title}"؟ لا يمكن التراجع عن هذا.',
  'pages.noHitRegistered': 'لم يتم تسجيل زيارة (تم بلوغ الحد، الصفحة متوقفة، أو نقاط غير كافية).',
  'pages.active': 'نشط',
  'pages.paused': 'متوقف',
  'pages.action': 'الإجراء',
  'pages.hits': 'الزيارات',
  'pages.spent': 'المستهلك',
  'pages.totalLimitLabel': 'الحد الإجمالي',
  'pages.simulateHit': 'محاكاة زيارة',
  'pages.noPagesMatch': 'لا توجد صفحات تطابق البحث',
  'pages.noPagesYet': 'لا توجد صفحات بعد',
  'pages.tryDifferent': 'جرب بحثاً أو منصة مختلفة.',
  'pages.addFirstPage': 'أضف صفحتك الأولى على وسائل التواصل لبدء استقبال التفاعل.',
  'pages.addYourFirstPage': 'أضف صفحتك الأولى',
  'pages.edit': 'تعديل',
  'pages.delete': 'حذف',
  'pages.pause': 'إيقاف',
  'pages.activate': 'تفعيل',

  // Earn Credits
  'earn.title': 'اكسب نقاط مجانية',
  'earn.subtitle': 'أعجب، تابع، اشترك، شاهد أو شارك صفحات الأعضاء الآخرين لتكسب نقاط. أنفق النقاط للترويج لصفحاتك.',
  'earn.categories': 'الفئات',
  'earn.tasks': 'مهمة',
  'earn.available': 'متاحة',
  'earn.task': 'مهمة',
  'earn.tasksCount': 'مهام',
  'earn.earnCreditsEach': 'نقطة لكل مهمة',
  'earn.didYouComplete': 'هل قمت بتنفيذ {action}؟',
  'earn.confirm': 'تأكيد',
  'earn.forCredits': 'اكسب نقاط',
  'earn.noTasks': 'لا توجد مهام متاحة حالياً',
  'earn.noTasksDesc': 'لم يقم أعضاء آخرون بإضافة صفحات نشطة بعد. أضف صفحاتك، ثم عُد هنا — عندما ينضم آخرون، ستظهر صفحاتهم كمهام.',
  'earn.selectCategory': 'اختر فئة لعرض المهام.',
  'earn.creditsEarned': '+{n} نقطة تم كسبها!',

  // Buy Credits
  'buy.title': 'شراء النقاط بـ USDT (TRC20)',
  'buy.subtitle': 'أرسل USDT إلى المحفظة أدناه، ثم أرسل هاش المعاملة. تُضاف النقاط بعد التحقق من دفعتك.',
  'buy.usdtWallet': 'محفظة USDT TRC20',
  'buy.copy': 'نسخ',
  'buy.copied': 'تم النسخ',
  'buy.networkWarning': 'أرسل USDT على شبكة TRC20 (Tron) فقط. إرسال عملات أو شبكات أخرى قد يؤدي لفقدان دائم.',
  'buy.choosePackage': 'اختر باقة',
  'buy.popular': 'الأكثر طلباً',
  'buy.submitPayment': 'أرسل دفعتك',
  'buy.youAreBuying': 'أنت تشتري',
  'buy.credits': 'نقطة',
  'buy.txHash': 'هاش المعاملة (TXID)',
  'buy.txHashPlaceholder': 'الصق هاش معاملة USDT',
  'buy.message': 'رسالة (اختياري)',
  'buy.messagePlaceholder': 'أي ملاحظة للفريق...',
  'buy.pasteTxHash': 'يرجى لصق هاش معاملة USDT.',
  'buy.submitOrder': 'إرسال الطلب',
  'buy.contactUs': 'تواصل معنا لتأكيد الدفع',
  'buy.orderSubmitted': 'تم إرسال الطلب! سنتحقق من دفعتك ونضيف النقاط قريباً.',
  'buy.failedSubmit': 'فشل إرسال الطلب.',
  'buy.yourOrders': 'طلباتك',
  'buy.total': 'الإجمالي',
  'buy.noOrders': 'لا توجد طلبات بعد. أرسل أول دفعة لشراء النقاط.',
  'buy.howItWorks': 'كيف يعمل',
  'buy.step1': 'انسخ عنوان محفظة USDT TRC20 أعلاه.',
  'buy.step2': 'أرسل مبلغ USDT المطابق للباقة المختارة.',
  'buy.step3': 'الصق هاش المعاملة وأرسل الطلب.',
  'buy.step4': 'تُضاف النقاط لحسابك بعد التحقق.',
  'buy.statusPending': 'قيد الانتظار',
  'buy.statusApproved': 'تمت الموافقة',
  'buy.statusRejected': 'مرفوض',

  // Referrals
  'ref.title': 'ادعُ أصدقاءك، اكسب نقاط',
  'ref.subtitle': 'شارك رابط الإحالة. تكسب 50 نقطة لكل صديق يسجل — ويحصل هو على 20 نقطة أيضاً.',
  'ref.totalReferrals': 'إجمالي الإحالات',
  'ref.creditsEarned': 'النقاط المكتسبة',
  'ref.perReferral': 'لكل إحالة',
  'ref.yourReferralLink': 'رابط الإحالة الخاص بك',
  'ref.referralCode': 'كود الإحالة',
  'ref.referralLink': 'رابط الإحالة',
  'ref.shareReferralLink': 'مشاركة رابط الإحالة',
  'ref.howItWorks': 'كيف تعمل الإحالات',
  'ref.step1Title': 'شارك رابطك',
  'ref.step1Desc': 'أرسل رابط الإحالة لأصدقاءك أو انشره على وسائل التواصل.',
  'ref.step2Title': 'يسجل صديقك',
  'ref.step2Desc': 'ينشئ حساباً باستخدام رابط الإحالة ويحصل على 20 نقطة مجانية.',
  'ref.step3Title': 'تكسب 50 نقطة',
  'ref.step3Desc': 'عند انضمامه، تُضاف 50 نقطة لرصيدك تلقائياً.',
  'ref.peopleReferred': 'الأشخاص الذين أحلتهم',
  'ref.joined': 'انضم',
  'ref.noReferrals': 'لا توجد إحالات بعد. شارك رابطك لبدء الكسب.',
  'ref.referredUser': 'مستخدم مُحال',
  'ref.previewLink': 'معاينة رابط الإحالة',

  // Credit History
  'history.netCredits': 'صافي النقاط',
  'history.earned': 'المكتسبة',
  'history.spent': 'المستهلكة',
  'history.creditHistory': 'سجل النقاط',
  'history.noTransactions': 'لا توجد معاملات بعد.',

  // Admin
  'nav.admin': 'لوحة الإدارة',
  'admin.title': 'لوحة تحكم الإدارة',
  'admin.subtitle': 'مراقبة الضغطات، رصيد النقاط، والموافقة على المشتريات',
  'admin.creditPool': 'رصيد النقاط',
  'admin.availableCredits': 'النقاط المتاحة',
  'admin.totalClicks': 'إجمالي الضغطات',
  'admin.collected': 'المجمّعة',
  'admin.distributed': 'الموزّعة',
  'admin.totalUsers': 'إجمالي المستخدمين',
  'admin.totalPages': 'إجمالي الصفحات',
  'admin.activePages': 'الصفحات النشطة',
  'admin.pendingOrders': 'طلبات بانتظار الموافقة',
  'admin.totalHits': 'إجمالي الزيارات',
  'admin.purchaseOrders': 'طلبات الشراء',
  'admin.buyer': 'المشتري',
  'admin.credits': 'النقاط',
  'admin.price': 'السعر',
  'admin.txHash': 'هاش المعاملة',
  'admin.status': 'الحالة',
  'admin.date': 'التاريخ',
  'admin.action': 'إجراء',
  'admin.approve': 'موافقة',
  'admin.reject': 'رفض',
  'admin.approved': 'تمت الموافقة',
  'admin.rejected': 'مرفوض',
  'admin.pending': 'قيد الانتظار',
  'admin.noOrders': 'لا توجد طلبات شراء بعد.',
  'admin.allPages': 'كل الصفحات',
  'admin.owner': 'المالك',
  'admin.platform': 'المنصة',
  'admin.actionType': 'الإجراء',
  'admin.title2': 'العنوان',
  'admin.hits': 'الزيارات',
  'admin.spent': 'المستهلك',
  'admin.allUsers': 'كل المستخدمين',
  'admin.email': 'البريد',
  'admin.balance': 'الرصيد',
  'admin.role': 'الدور',
  'admin.admin': 'مدير',
  'admin.member': 'عضو',
  'admin.joined': 'انضم',
  'admin.noAccess': 'ليس لديك صلاحية إدارة.',
  'admin.insufficientPool': 'لا يوجد ما يكفي من النقاط في الرصيد للموافقة على هذا الطلب.',
  'admin.approveConfirm': 'الموافقة على هذا الطلب؟ ستُضاف {n} نقطة للمشتري.',
  'admin.rejectConfirm': 'رفض طلب الشراء هذا؟',
  'admin.poolBalance': 'رصيد المجمع',
  'admin.onePerClick': 'نقطة واحدة لكل ضغطة',

  // Platforms
  'platform.facebook': 'فيسبوك',
  'platform.instagram': 'إنستغرام',
  'platform.youtube': 'يوتيوب',
  'platform.twitter': 'تويتر / X',
  'platform.tiktok': 'تيك توك',
  'platform.soundcloud': 'ساوند كلاود',
  'platform.website': 'موقع ويب',

  // Actions
  'action.likes': 'إعجابات',
  'action.followers': 'متابعون',
  'action.subscribers': 'مشتركون',
  'action.views': 'مشاهدات',
  'action.shares': 'مشاركات',
  'action.retweets': 'إعادات تغريد',
  'action.hits': 'زيارات',
};

const DICTS: Record<Lang, Dict> = { en, ar };

type I18nContextType = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: string, vars?: Record<string, string | number>) => string;
  dir: 'ltr' | 'rtl';
};

const I18nContext = createContext<I18nContextType>({
  lang: 'en',
  setLang: () => {},
  t: (k) => k,
  dir: 'ltr',
});

const STORAGE_KEY = 'like4like_lang';

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === 'undefined') return 'en';
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'ar' || saved === 'en' ? saved : 'en';
  });

  const dir = lang === 'ar' ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  function setLang(l: Lang) {
    setLangState(l);
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, l);
    }
  }

  function t(key: string, vars?: Record<string, string | number>): string {
    let str = DICTS[lang][key] ?? DICTS.en[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        str = str.replace(`{${k}}`, String(v));
      }
    }
    return str;
  }

  return (
    <I18nContext.Provider value={{ lang, setLang, t, dir }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
