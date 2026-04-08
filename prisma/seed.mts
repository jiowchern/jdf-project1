import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";

async function main() {
  const { PrismaClient } = await import("../src/generated/prisma/client.ts");

  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  const email = process.env.INITIAL_ADMIN_EMAIL;

  if (!email) {
    console.error(
      "INITIAL_ADMIN_EMAIL must be set in environment variables."
    );
    process.exit(1);
  }

  const existingAdmin = await prisma.admin.findFirst();
  if (existingAdmin) {
    console.log("Admin already exists, skipping admin seed.");
  } else {
    await prisma.admin.create({
      data: {
        email,
        name: "Super Admin",
        role: "super_admin",
        permissions: [
          "manage_products",
          "manage_orders",
          "approve_customers",
          "manage_languages",
          "manage_translations",
          "manage_admins",
        ],
        isActive: true,
      },
    });

    console.log(`Super admin created with email: ${email}`);
  }

  // Seed languages
  const defaultLanguages = [
    { code: "en", name: "English", isDefault: true, isActive: true, sortOrder: 0 },
    { code: "zh-CN", name: "简体中文", isDefault: false, isActive: true, sortOrder: 1 },
    { code: "zh-TW", name: "繁體中文", isDefault: false, isActive: true, sortOrder: 2 },
  ];

  for (const lang of defaultLanguages) {
    await prisma.language.upsert({
      where: { code: lang.code },
      update: {},
      create: lang,
    });
  }
  console.log("Default languages seeded.");

  // Seed translation keys and values
  const translationData = [
    // Home
    { key: "{TEXT_1}", description: "Homepage hero title", category: "home", en: "Welcome to MVP Shop", "zh-CN": "欢迎来到 MVP 商店", "zh-TW": "歡迎來到 MVP 商店" },
    { key: "{TEXT_2}", description: "Homepage hero subtitle", category: "home", en: "Browse our products and place your order today.", "zh-CN": "浏览我们的产品，立即下单。", "zh-TW": "瀏覽我們的產品，立即下單。" },
    { key: "{TEXT_3}", description: "Homepage CTA button", category: "home", en: "Browse Products", "zh-CN": "浏览产品", "zh-TW": "瀏覽產品" },
    // Common
    { key: "{TEXT_4}", description: "Products nav link / page title", category: "common", en: "Products", "zh-CN": "产品", "zh-TW": "產品" },
    { key: "{TEXT_5}", description: "My Orders nav link / page title", category: "common", en: "My Orders", "zh-CN": "我的订单", "zh-TW": "我的訂單" },
    { key: "{TEXT_6}", description: "Login button / page title", category: "common", en: "Login", "zh-CN": "登录", "zh-TW": "登入" },
    { key: "{TEXT_7}", description: "Register button / page title", category: "common", en: "Register", "zh-CN": "注册", "zh-TW": "註冊" },
    { key: "{TEXT_8}", description: "Logout button", category: "common", en: "Logout", "zh-CN": "退出", "zh-TW": "登出" },
    { key: "{TEXT_9}", description: "Site name / brand", category: "common", en: "MVP Shop", "zh-CN": "MVP 商店", "zh-TW": "MVP 商店" },
    { key: "{TEXT_10}", description: "No products message", category: "products", en: "No products available.", "zh-CN": "暂无产品。", "zh-TW": "目前沒有產品。" },
    { key: "{TEXT_11}", description: "No image placeholder", category: "products", en: "No Image", "zh-CN": "无图片", "zh-TW": "無圖片" },
    { key: "{TEXT_12}", description: "Out of stock label", category: "products", en: "Out of stock", "zh-CN": "缺货", "zh-TW": "缺貨" },
    // Admin common
    { key: "{TEXT_13}", description: "Admin Panel title", category: "admin", en: "Admin Panel", "zh-CN": "管理后台", "zh-TW": "管理後台" },
    { key: "{TEXT_14}", description: "Dashboard nav link", category: "admin", en: "Dashboard", "zh-CN": "仪表板", "zh-TW": "儀表板" },
    { key: "{TEXT_15}", description: "Orders nav link", category: "admin", en: "Orders", "zh-CN": "订单", "zh-TW": "訂單" },
    { key: "{TEXT_16}", description: "Languages nav link", category: "admin", en: "Languages", "zh-CN": "语言", "zh-TW": "語言" },
    { key: "{TEXT_17}", description: "Translations nav link", category: "admin", en: "Translations", "zh-CN": "翻译", "zh-TW": "翻譯" },
    { key: "{TEXT_18}", description: "Loading text", category: "common", en: "Loading...", "zh-CN": "加载中...", "zh-TW": "載入中..." },
    // Admin dashboard
    { key: "{TEXT_19}", description: "Welcome back message", category: "admin", en: "Welcome back,", "zh-CN": "欢迎回来，", "zh-TW": "歡迎回來，" },
    { key: "{TEXT_20}", description: "Manage product catalog description", category: "admin", en: "Manage your product catalog", "zh-CN": "管理您的产品目录", "zh-TW": "管理您的產品目錄" },
    { key: "{TEXT_21}", description: "View and manage orders description", category: "admin", en: "View and manage orders", "zh-CN": "查看和管理订单", "zh-TW": "查看與管理訂單" },
    { key: "{TEXT_22}", description: "Manage supported languages description", category: "admin", en: "Manage supported languages", "zh-CN": "管理支持的语言", "zh-TW": "管理支援的語言" },
    { key: "{TEXT_23}", description: "Edit translations description", category: "admin", en: "Edit translation keys and values", "zh-CN": "编辑翻译键值", "zh-TW": "編輯翻譯鍵值" },
    // Admin products
    { key: "{TEXT_24}", description: "Add Product button", category: "admin", en: "Add Product", "zh-CN": "新增产品", "zh-TW": "新增產品" },
    { key: "{TEXT_25}", description: "Title table header", category: "common", en: "Title", "zh-CN": "标题", "zh-TW": "標題" },
    { key: "{TEXT_26}", description: "Price table header", category: "common", en: "Price", "zh-CN": "价格", "zh-TW": "價格" },
    { key: "{TEXT_27}", description: "Stock table header", category: "common", en: "Stock", "zh-CN": "库存", "zh-TW": "庫存" },
    { key: "{TEXT_28}", description: "Status table header", category: "common", en: "Status", "zh-CN": "状态", "zh-TW": "狀態" },
    { key: "{TEXT_29}", description: "Actions table header", category: "common", en: "Actions", "zh-CN": "操作", "zh-TW": "操作" },
    { key: "{TEXT_30}", description: "Edit action", category: "common", en: "Edit", "zh-CN": "编辑", "zh-TW": "編輯" },
    { key: "{TEXT_31}", description: "Delete action", category: "common", en: "Delete", "zh-CN": "删除", "zh-TW": "刪除" },
    { key: "{TEXT_32}", description: "No products yet message", category: "admin", en: "No products yet.", "zh-CN": "暂无产品。", "zh-TW": "目前沒有產品。" },
    { key: "{TEXT_33}", description: "Confirm delete product", category: "admin", en: "Are you sure you want to delete this product?", "zh-CN": "确定要删除此产品吗？", "zh-TW": "確定要刪除此產品嗎？" },
    // Admin orders
    { key: "{TEXT_34}", description: "Order ID header", category: "admin", en: "Order ID", "zh-CN": "订单编号", "zh-TW": "訂單編號" },
    { key: "{TEXT_35}", description: "Customer header", category: "admin", en: "Customer", "zh-CN": "客户", "zh-TW": "客戶" },
    { key: "{TEXT_36}", description: "Items header", category: "admin", en: "Items", "zh-CN": "商品", "zh-TW": "商品" },
    { key: "{TEXT_37}", description: "Total header", category: "common", en: "Total", "zh-CN": "总计", "zh-TW": "合計" },
    { key: "{TEXT_38}", description: "Date header", category: "common", en: "Date", "zh-CN": "日期", "zh-TW": "日期" },
    { key: "{TEXT_39}", description: "No orders yet", category: "admin", en: "No orders yet.", "zh-CN": "暂无订单。", "zh-TW": "目前沒有訂單。" },
    // Product form
    { key: "{TEXT_40}", description: "New Product page title", category: "admin", en: "New Product", "zh-CN": "新增产品", "zh-TW": "新增產品" },
    { key: "{TEXT_41}", description: "Edit Product page title", category: "admin", en: "Edit Product", "zh-CN": "编辑产品", "zh-TW": "編輯產品" },
    { key: "{TEXT_42}", description: "Description label", category: "common", en: "Description", "zh-CN": "描述", "zh-TW": "描述" },
    { key: "{TEXT_43}", description: "Image URL label", category: "admin", en: "Image URL", "zh-CN": "图片链接", "zh-TW": "圖片連結" },
    { key: "{TEXT_44}", description: "Draft status", category: "common", en: "Draft", "zh-CN": "草稿", "zh-TW": "草稿" },
    { key: "{TEXT_45}", description: "Published status", category: "common", en: "Published", "zh-CN": "已发布", "zh-TW": "已發布" },
    { key: "{TEXT_46}", description: "Save Changes button", category: "common", en: "Save Changes", "zh-CN": "保存更改", "zh-TW": "儲存變更" },
    { key: "{TEXT_47}", description: "Saving button state", category: "common", en: "Saving...", "zh-CN": "保存中...", "zh-TW": "儲存中..." },
    { key: "{TEXT_48}", description: "Create Product button", category: "admin", en: "Create Product", "zh-CN": "创建产品", "zh-TW": "建立產品" },
    { key: "{TEXT_49}", description: "Creating button state", category: "admin", en: "Creating...", "zh-CN": "创建中...", "zh-TW": "建立中..." },
    { key: "{TEXT_50}", description: "Cancel button", category: "common", en: "Cancel", "zh-CN": "取消", "zh-TW": "取消" },
    // Auth pages
    { key: "{TEXT_51}", description: "Admin Login title", category: "auth", en: "Admin Login", "zh-CN": "管理员登录", "zh-TW": "管理員登入" },
    { key: "{TEXT_52}", description: "Email label", category: "common", en: "Email", "zh-CN": "邮箱", "zh-TW": "電子郵件" },
    { key: "{TEXT_53}", description: "Password label", category: "common", en: "Password", "zh-CN": "密码", "zh-TW": "密碼" },
    { key: "{TEXT_54}", description: "Logging in button state", category: "common", en: "Logging in...", "zh-CN": "登录中...", "zh-TW": "登入中..." },
    { key: "{TEXT_55}", description: "Customer Login title", category: "auth", en: "Customer Login", "zh-CN": "客户登录", "zh-TW": "客戶登入" },
    { key: "{TEXT_56}", description: "Don't have an account?", category: "auth", en: "Don't have an account?", "zh-CN": "还没有账号？", "zh-TW": "還沒有帳號？" },
    { key: "{TEXT_57}", description: "Create Account title", category: "auth", en: "Create Account", "zh-CN": "创建账号", "zh-TW": "建立帳號" },
    { key: "{TEXT_58}", description: "Name label", category: "common", en: "Name", "zh-CN": "姓名", "zh-TW": "姓名" },
    { key: "{TEXT_59}", description: "Creating account state", category: "auth", en: "Creating account...", "zh-CN": "创建账号中...", "zh-TW": "建立帳號中..." },
    { key: "{TEXT_60}", description: "Already have an account?", category: "auth", en: "Already have an account?", "zh-CN": "已有账号？", "zh-TW": "已有帳號？" },
    // Customer orders page
    { key: "{TEXT_61}", description: "No orders yet (customer)", category: "orders", en: "No orders yet.", "zh-CN": "暂无订单。", "zh-TW": "目前沒有訂單。" },
    { key: "{TEXT_62}", description: "Login here link", category: "auth", en: "Login here", "zh-CN": "点此登录", "zh-TW": "點此登入" },
    { key: "{TEXT_63}", description: "Please login to view orders", category: "auth", en: "Please login to view orders", "zh-CN": "请登录以查看订单", "zh-TW": "請登入以查看訂單" },
    { key: "{TEXT_64}", description: "item(s) count", category: "orders", en: "item(s)", "zh-CN": "件商品", "zh-TW": "件商品" },
    // Product detail
    { key: "{TEXT_65}", description: "in stock suffix", category: "products", en: "in stock", "zh-CN": "有库存", "zh-TW": "有庫存" },
    { key: "{TEXT_66}", description: "Quantity label", category: "products", en: "Quantity:", "zh-CN": "数量：", "zh-TW": "數量：" },
    { key: "{TEXT_67}", description: "Buy Now button", category: "products", en: "Buy Now", "zh-CN": "立即购买", "zh-TW": "立即購買" },
    { key: "{TEXT_68}", description: "Placing order state", category: "products", en: "Placing order...", "zh-CN": "下单中...", "zh-TW": "下單中..." },
    { key: "{TEXT_69}", description: "Out of Stock button", category: "products", en: "Out of Stock", "zh-CN": "缺货", "zh-TW": "缺貨" },
  ];

  const langs = await prisma.language.findMany();
  const langMap = Object.fromEntries(langs.map((l) => [l.code, l.id]));

  for (const item of translationData) {
    const tk = await prisma.translationKey.upsert({
      where: { key: item.key },
      update: {},
      create: { key: item.key, description: item.description, category: item.category },
    });

    for (const langCode of ["en", "zh-CN", "zh-TW"] as const) {
      const value = item[langCode];
      if (value && langMap[langCode]) {
        await prisma.translation.upsert({
          where: {
            languageId_translationKeyId: {
              languageId: langMap[langCode],
              translationKeyId: tk.id,
            },
          },
          update: {},
          create: {
            languageId: langMap[langCode],
            translationKeyId: tk.id,
            value,
          },
        });
      }
    }
  }
  console.log("Translation keys and values seeded.");

  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
