/* ayu specific */
"use strict";

Java.perform(() => {
    /* some okhttp3 shi */
    const RealCall = Java.use("okhttp3.internal.connection.RealCall");

    RealCall.execute.implementation = function () {
        const url = this.request().url().toString();
        const resp = this.execute();
        console.log(`[okhttp sync] ${resp.code()} ${url}`);
        try {
            console.log(`[okhttp sync] body: ${resp.peekBody(65536).string()}`);
        } catch (_) {}
        return resp;
    };

    RealCall.enqueue.implementation = function (cb) {
        const url = this.request().url().toString();
        console.log(`[okhttp enqueue] ${url}`);
        this.enqueue(cb);
    };

    /* gettin lsparanoid url */
    const Deobfuscator = Java.use(
        "org.lsposed.lsparanoid.Deobfuscator$AyuGram4A$TMessagesProj",
    );
    const Long = Java.use("java.lang.Long");
    const rcKey = Long.parseLong("-96320342438568");
    const rcUrl = Deobfuscator.getString(rcKey);
    console.log(`[*] RC url from lsparanoid: ${rcUrl}`);

    try {
        const HttpImpl1 = Java.use(
            "com.radolyn.ayugram.utils.remote.RemoteHttpImpl$1",
        );
        HttpImpl1.onResponse.implementation = function (call, response) {
            console.log(`[rc] onResponse code=${response.code()}`);
            try {
                const body = response.peekBody(65536);
                if (body) console.log(`[rc] body: ${body.string()}`);
            } catch (e) {
                console.warn("[rc] peekBody failed:", e.message);
            }
            this.onResponse(call, response);
        };
        console.log("[*] onResponse hooked");
    } catch (e) {
        console.warn("[!] onResponse hook failed:", e.message);
    }

    /* forcin http */
    const RemoteUtils = Java.use(
        "com.exteragram.messenger.utils.network.RemoteUtils",
    );
    RemoteUtils.getStringConfigValue.overload(
        "java.lang.String",
        "java.lang.String",
    ).implementation = function (key, def) {
        if (key === "rc_transport") {
            console.log("[*] rc_transport forced to http");
            return "http";
        }
        return this.getStringConfigValue(key, def);
    };
    console.log("[*] rc_transport hook ready");
});
