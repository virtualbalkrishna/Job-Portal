import https from "https";

const url = "https://res.cloudinary.com/dkloubr89/raw/upload/v17182966493/Kripa_Resume.pdf";

https.get(url, (res) => {
    console.log("Status Code:", res.statusCode);
    console.log("Headers:", res.headers);
    let size = 0;
    res.on("data", (chunk) => {
        size += chunk.length;
    });
    res.on("end", () => {
        console.log("Response size:", size);
    });
}).on("error", (err) => {
    console.error("Error:", err);
});
