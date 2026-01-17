const hex = "48656c6c6f2c20536f6c616e61212c20e68891e698afe7acace4ba8ce4b8aae78988e69cac";

// 方法1：转为 UTF-8 字符串
const utf8String = Buffer.from(hex, "hex").toString("utf8");
console.log("UTF-8 字符串:", utf8String);

// 方法2：转为 ASCII 字符串（如果只是 ASCII 部分）
const asciiPart = Buffer.from(hex.substring(0, 26), "hex").toString("ascii");
console.log("ASCII 部分:", asciiPart);

// 方法3：显示字节信息
const buffer = Buffer.from(hex, "hex");
console.log("字节数:", buffer.length);
console.log("16进制:", buffer.toString("hex"));
console.log("UTF-8:", buffer.toString("utf8"));
