"use strict";

const KEYS = [
    KEYS_PLACEHOLDER,
];

Java.perform(() => {
    const Deobfuscator = Java.use(
        "org.lsposed.lsparanoid.Deobfuscator$AyuGram4A$TMessagesProj",
    );
    const Long = Java.use("java.lang.Long");

    const results = {};
    let failed = 0;

    console.log(`[*] dumping ${KEYS.length} strings...`);

    for (const key of KEYS) {
        try {
            const val = Deobfuscator.getString(Long.parseLong(key));
            results[key] = val;
        } catch (e) {
            failed++;
        }
    }

    console.log(
        `[*] done: ${Object.keys(results).length} ok, ${failed} failed`,
    );

    /* вывод JSON */
    console.log(JSON.stringify(results, null, 2));

    /* сохранение на устройство */
    try {
        const FileWriter = Java.use("java.io.FileWriter");
        const fw = FileWriter.$new("/sdcard/lsparanoid_full_dump.json");
        fw.write(JSON.stringify(results, null, 2));
        fw.close();
        console.log("[*] saved to /sdcard/lsparanoid_full_dump.json");
    } catch (e) {
        console.error("[!] save failed:", e.message);
    }
});
