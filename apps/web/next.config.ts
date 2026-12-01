import { varlockNextConfigPlugin } from "@varlock/nextjs-integration/plugin";

// The Docker image resolves the env at boot through varlock/auto-load
const withVarlock = varlockNextConfigPlugin({ freezeIntoBundle: false });

import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	output: "standalone",
	reactCompiler: true,
	rewrites() {
		const internalApi = process.env.INTERNAL_API_URL;
		if (!internalApi) {
			return [];
		}
		return [
			{ destination: `${internalApi}/trpc/:path*`, source: "/trpc/:path*" },
			{
				destination: `${internalApi}/api/auth/:path*`,
				source: "/api/auth/:path*",
			},
		];
	},
	typedRoutes: true,
};

export default withVarlock(nextConfig);
