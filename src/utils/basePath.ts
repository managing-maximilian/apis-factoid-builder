let basePath = "/manmax/factoid-builder";

if (import.meta.env.MODE === "development") {
    basePath = "";

}

export { basePath };

