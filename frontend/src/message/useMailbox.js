import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";

export default function useMailbox(boxNumber, emptyNotice) {
    const accessToken = Cookies.get("access_token");
    const [revision, setRevision] = useState(0);
    const [result, setResult] = useState(null);

    useEffect(() => {
        if (!accessToken) return;
        let current = true;
        const url = `http://localhost:8000/message_box/${boxNumber}/`;
        axios.get(url, { headers: { Authorization: `Bearer ${accessToken}` } })
            .then(({ data }) => {
                if (current) setResult({ accessToken, revision, boxNumber, messages: data });
            })
            .catch(() => {
                if (current) setResult({ accessToken, revision, boxNumber, failed: true });
            });
        return () => { current = false; };
    }, [accessToken, revision, boxNumber]);

    const active = accessToken && result?.accessToken === accessToken &&
        result.revision === revision && result.boxNumber === boxNumber;
    const messages = active ? result.messages : undefined;
    let notice = "";
    if (accessToken && !active) notice = "쪽지함을 불러오는 중입니다.";
    else if (active && result.failed) notice = "쪽지함을 불러오지 못했습니다.";
    else if (messages?.length === 0) notice = emptyNotice;
    return { messages, notice, refresh: () => setRevision(value => value + 1) };
}
