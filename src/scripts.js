const API_KEY = "freeAokDFU3xHiGkPr6knA6Yk7OgVsxh";

document.addEventListener("DOMContentLoaded", () => {
    const rateInput = document.getElementById("rate");
    const weightInput = document.getElementById("weight");
    const wageInput = document.getElementById("wage");
    const profitInput = document.getElementById("profit");

    let rateRaw = 3; // raw gold rate as a number

    // format number as Toman currency with Persian thousands separator
    const formatCurrency = (num) =>
        new Intl.NumberFormat("fa-IR").format(Math.round(num)) + " تومان";

    // parse input string to number after converting Persian digits to English
    const parseNumber = (str) => {
        if (!str) return 0;
        // convert Persian digits to English digits
        str = persianToEnglishNumbers(str.toString());
        return parseFloat(str.replace(/,/g, "").trim()) || 0;
    };

    // convert Persian digits in string to English digits
    function persianToEnglishNumbers(str) {
        const persianNumbers = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹'];
        const englishNumbers = ['0','1','2','3','4','5','6','7','8','9'];
        let output = str;
        for (let i = 0; i < persianNumbers.length; i++) {
            const regex = new RegExp(persianNumbers[i], 'g');
            output = output.replace(regex, englishNumbers[i]);
        }
        return output;
    }

    function calculate() {
        const rate = rateRaw;
        const weight = parseNumber(weightInput.value) || 0;
        const wage = parseNumber(wageInput.value) || 0;
        const profit = parseNumber(profitInput.value) || 0;

        if (weight === 0) {
            displayAllZeros();
            return;
        }

        const price = weight * rate;
        document.getElementById("market-price").textContent = formatCurrency(price);

        if (wage > 0) {
            const wageCost = price * (wage / 100);
            document.getElementById("market-wage").textContent = formatCurrency(wageCost);

            if (profit > 0) {
                const sellerProfit = (price + wageCost) * (profit / 100);
                const tax = (sellerProfit + wageCost) * 0.09;
                const totalMarket = price + wageCost + sellerProfit + tax;

                document.getElementById("market-seller-profit").textContent = formatCurrency(sellerProfit);
                document.getElementById("market-tax").textContent = formatCurrency(tax);
                document.getElementById("market-total").textContent = formatCurrency(totalMarket);
            } else {
                resetProfitTaxTotal();
            }
        } else {
            resetWageProfitTaxTotal();
        }

        // Talasi calculations (example)
        calculateTalasi(price);
    }

    function displayAllZeros() {
        ["market-price", "market-wage", "market-seller-profit", "market-tax", "market-total",
            "talasi-price", "talasi-seller-profit", "talasi-total"].forEach(id => {
            document.getElementById(id).textContent = formatCurrency(0);
        });
    }

    function resetProfitTaxTotal() {
        document.getElementById("market-seller-profit").textContent = formatCurrency(0);
        document.getElementById("market-tax").textContent = formatCurrency(0);
        document.getElementById("market-total").textContent = formatCurrency(0);
    }

    function resetWageProfitTaxTotal() {
        document.getElementById("market-wage").textContent = formatCurrency(0);
        resetProfitTaxTotal();
    }

    function calculateTalasi(price) {
        // Talasi calculation
        const sellerProfitTalasi = price * 0.01;
        const totalTalasi = price + sellerProfitTalasi;

        document.getElementById("talasi-price").textContent = formatCurrency(price);
        document.getElementById("talasi-seller-profit").textContent = formatCurrency(sellerProfitTalasi);
        document.getElementById("talasi-total").textContent = formatCurrency(totalTalasi);
    }

    async function fetchGoldPriceToman() {
        try {
            const res = await fetch(
                `https://api.navasan.tech/latest/?api_key=${API_KEY}&item=18ayar`,
                { mode: "cors" }
            );
            const data = await res.json();

            if (!data["18ayar"] || !data["18ayar"].value)
                throw new Error("Key '18ayar' not found");

            rateRaw = Math.round(parseFloat(data["18ayar"].value) / 10);

            rateInput.value = rateRaw.toLocaleString("fa-IR");
            document.getElementById("gold-price").textContent =
                rateRaw.toLocaleString("fa-IR") + " تومان";

            calculate();
        } catch (err) {
            document.getElementById("gold-price").textContent = " Error fetching price.";
            console.error(err);
            console.log(err);
        }
    }

    // allow only digits and comma in rate input (if needed)
    rateInput.addEventListener("input", (e) => {
        let val = e.target.value.replace(/[^\d,]/g, "");
        e.target.value = val;
    });

    rateInput.addEventListener("change", (e) => {
        const num = parseNumber(e.target.value);
        if (num > 0) {
            rateRaw = num;
            e.target.value = rateRaw.toLocaleString("fa-IR");
            calculate();
        }
    });

    [weightInput, wageInput, profitInput].forEach(input =>
        input.addEventListener("input", () => calculate())
    );

    fetchGoldPriceToman();
});
