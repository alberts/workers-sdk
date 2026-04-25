import { afterEach, describe, it, vi } from "vitest";
import {
	DEFAULT_CONTAINER_EGRESS_INTERCEPTOR_IMAGE,
	getDefaultContainerEgressInterceptorImage,
	getDockerContainerPlatform,
	getEgressInterceptorImage,
	getEgressInterceptorImageForDocker,
	pullEgressInterceptorImage,
} from "../src/images";
import { runDockerCmd, runDockerCmdWithOutput } from "../src/utils";

vi.mock("../src/utils", async (importOriginal) => {
	const mod: object = await importOriginal();
	return {
		...mod,
		runDockerCmd: vi.fn(),
		runDockerCmdWithOutput: vi.fn(),
	};
});

describe("getDefaultContainerEgressInterceptorImage", () => {
	it("should return the amd64 image digest for linux/amd64", ({ expect }) => {
		expect(getDefaultContainerEgressInterceptorImage("linux/amd64")).toBe(
			"cloudflare/proxy-everything:3cb1195@sha256:6b7ab58f31166045c25047ab81d707e6d7746efe6047eb9b06f43afd64cfc1c9"
		);
	});

	it("should return the arm64 image digest for linux/arm64", ({ expect }) => {
		expect(getDefaultContainerEgressInterceptorImage("linux/arm64")).toBe(
			"cloudflare/proxy-everything:3cb1195@sha256:78c7910f4575a511d928d7824b1cbcaec6b7c4bf4dbb3fafaeeae3104030e73c"
		);
	});

	it("should return the multi-platform image digest for unsupported platforms", ({
		expect,
	}) => {
		expect(getDefaultContainerEgressInterceptorImage("linux/riscv64")).toBe(
			DEFAULT_CONTAINER_EGRESS_INTERCEPTOR_IMAGE
		);
	});
});

describe("getDockerContainerPlatform", () => {
	afterEach(() => {
		vi.clearAllMocks();
	});

	it("should normalize Docker's native platform", ({ expect }) => {
		vi.mocked(runDockerCmdWithOutput).mockReturnValue("linux/aarch64");

		expect(getDockerContainerPlatform("docker")).toBe("linux/arm64");
	});

	it("should return undefined when Docker's native platform cannot be detected", ({
		expect,
	}) => {
		vi.mocked(runDockerCmdWithOutput).mockImplementation(() => {
			throw new Error("docker unavailable");
		});

		expect(getDockerContainerPlatform("docker")).toBeUndefined();
	});
});

describe("getEgressInterceptorImage", () => {
	afterEach(() => {
		vi.unstubAllEnvs();
	});

	it("should return the default egress interceptor image for a platform", ({
		expect,
	}) => {
		expect(getEgressInterceptorImage("linux/arm64")).toBe(
			"cloudflare/proxy-everything:3cb1195@sha256:78c7910f4575a511d928d7824b1cbcaec6b7c4bf4dbb3fafaeeae3104030e73c"
		);
	});

	it("should return the configured egress interceptor image", ({ expect }) => {
		vi.stubEnv("MINIFLARE_CONTAINER_EGRESS_IMAGE", "custom-proxy:latest");

		expect(getEgressInterceptorImage()).toBe("custom-proxy:latest");
	});
});

describe("pullEgressInterceptorImage", () => {
	afterEach(() => {
		vi.clearAllMocks();
	});

	it("should return the egress interceptor image matching Docker's native platform", ({
		expect,
	}) => {
		vi.mocked(runDockerCmdWithOutput).mockReturnValue("linux/arm64");

		expect(getEgressInterceptorImageForDocker("docker")).toBe(
			"cloudflare/proxy-everything:3cb1195@sha256:78c7910f4575a511d928d7824b1cbcaec6b7c4bf4dbb3fafaeeae3104030e73c"
		);
	});

	it("should pull the egress interceptor image without forcing a platform", async ({
		expect,
	}) => {
		vi.mocked(runDockerCmdWithOutput).mockReturnValue("linux/arm64");

		await pullEgressInterceptorImage("docker");

		expect(runDockerCmd).toHaveBeenCalledWith("docker", [
			"pull",
			"cloudflare/proxy-everything:3cb1195@sha256:78c7910f4575a511d928d7824b1cbcaec6b7c4bf4dbb3fafaeeae3104030e73c",
		]);
	});
});
