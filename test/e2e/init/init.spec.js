import { describe, it, expect, beforeEach } from "vitest";
import { execa } from "execa";

const binPath = "./bin/moleculer.js";

const rm = require("rimraf");
const fs = require("fs");
const path = require("path");

const TEMPLATE_ROOT = "./test/e2e/init/templates/";
const TMP_PATH = "./tmp";

describe("E2E: init command", () => {
	describe("Install project dependencies", () => {
		const template = TMP_PATH + "/starter";
		const project = TMP_PATH + "/project";
		const bin = path.resolve(TMP_PATH, "bin");

		beforeEach(() => {
			rm.sync(TMP_PATH);
			fs.mkdirSync(template + "/template", { recursive: true });
			fs.writeFileSync(template + "/template/package.json", "{}");
			fs.mkdirSync(bin);

			// Record the command in its working directory without installing packages.
			const windows = process.platform === "win32";
			for (const name of ["npm", "yarn"]) {
				const file = path.join(bin, windows ? name + ".cmd" : name);
				const script = windows
					? `@echo ${name} %*>>install.log\r\n`
					: `#!/bin/sh\necho ${name} "$@" >>install.log\n`;
				fs.writeFileSync(file, script, { mode: 0o755 });
			}
		});

		it.each([
			["default to npm without yarn.lock", false, "--install", "npm install"],
			["use Yarn with yarn.lock", true, "--install", "yarn install"],
			["prompt to install with Yarn", true, null, "yarn install"],
			["skip Yarn with --no-install", true, "--no-install", null]
		])("should %s", async (description, lock, flag, command) => {
			if (lock) fs.writeFileSync(template + "/template/yarn.lock", "");

			const args = [binPath, "init", template, "demo", project];
			if (flag) args.push(flag);
			const { stdout } = await execa("node", args, {
				env: { PATH: bin + path.delimiter + process.env.PATH },
				input: flag ? undefined : "\n"
			});

			expect(stdout).toContain("Done!");
			if (!flag) expect(stdout).toContain(`Would you like to run '${command}'?`);
			const log = project + "/install.log";
			if (command) {
				expect(stdout).toContain(`Running '${command}'`);
				expect(fs.readFileSync(log, "utf8").trim()).toBe(command);
			} else {
				expect(fs.existsSync(log)).toBe(false);
			}
		});
	});

	describe("Init 'no-meta' template", () => {
		const templateName = "no-meta";
		const templatePath = TEMPLATE_ROOT + "/" + templateName;

		beforeEach(() => rm.sync(TMP_PATH));

		it("should generate template", async () => {
			const { stdout, stderr, exitCode } =
				await execa`node ${binPath} init ${templatePath} e2e-demo ./tmp --no-install`;

			console.log(stdout);
			expect(stdout).toContain("Done!");
			expect(exitCode).toBe(0);
			expect(stderr).toBe("");

			expect(fs.readFileSync(TMP_PATH + "/e2e-demo.project", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/index.js", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/README.md", "utf8")).toMatchSnapshot();
		}, 10_000);
	});

	describe("Init 'handlebars' template", () => {
		const templateName = "handlebars";
		const templatePath = TEMPLATE_ROOT + "/" + templateName;

		beforeEach(() => rm.sync(TMP_PATH));

		it("should generate template with lint file", async () => {
			const { stdout, stderr, exitCode } = await execa("node", [
				binPath,
				"init",
				templatePath,
				"e2e-demo",
				"./tmp",
				"--no-install",
				"--@fullName=John Doe",
				"--@projectDescription='Test project'",
				"--@lint=true"
			]);

			console.log(stdout);
			expect(stdout).toContain("Before hook");
			expect(stdout).toContain("After hook");
			expect(stdout).toContain("Complete hook");
			expect(stdout).toContain("Created project 'e2e-demo'!");
			expect(exitCode).toBe(0);
			expect(stderr).toBe("");

			expect(fs.readFileSync(TMP_PATH + "/e2e-demo.project", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/index.js", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/README.md", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/SKIP.md", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/.eslintrc.js", "utf8")).toMatchSnapshot();
		}, 10_000);

		it("should generate template without lint file", async () => {
			const { stdout, stderr, exitCode } = await execa("node", [
				binPath,
				"init",
				templatePath,
				"e2e-demo",
				"./tmp",
				"--no-install",
				"--@fullName=John Doe",
				"--@projectDescription='Test project'",
				"--@lint=false"
			]);

			console.log(stdout);
			expect(stdout).toContain("Before hook");
			expect(stdout).toContain("After hook");
			expect(stdout).toContain("Complete hook");
			expect(stdout).toContain("Created project 'e2e-demo'!");
			expect(exitCode).toBe(0);
			expect(stderr).toBe("");

			expect(fs.readFileSync(TMP_PATH + "/e2e-demo.project", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/index.js", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/README.md", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/SKIP.md", "utf8")).toMatchSnapshot();
			expect(fs.existsSync(TMP_PATH + "/.eslintrc.js")).toBe(false);
		}, 10_000);
	});

	describe("Init 'nunjucks' template", () => {
		const templateName = "nunjucks";
		const templatePath = TEMPLATE_ROOT + "/" + templateName;

		beforeEach(() => rm.sync(TMP_PATH));

		it("should generate template with lint file", async () => {
			const { stdout, stderr, exitCode } = await execa("node", [
				binPath,
				"init",
				templatePath,
				"e2e-demo",
				"./tmp",
				"--no-install",
				"--@fullName=John Doe",
				"--@projectDescription='Test project'",
				"--@lint=true"
			]);

			console.log(stdout);
			expect(stdout).toContain("Done!");
			expect(exitCode).toBe(0);
			expect(stderr).toBe("");

			expect(fs.readFileSync(TMP_PATH + "/e2e-demo.project", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/package.json", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/README.md", "utf8")).toMatchSnapshot();
		}, 10_000);

		it("should generate template without lint file", async () => {
			const { stdout, stderr, exitCode } = await execa("node", [
				binPath,
				"init",
				templatePath,
				"e2e-demo",
				"./tmp",
				"--no-install",
				"--@fullName=John Doe",
				"--@projectDescription='Test project'",
				"--@lint=false"
			]);

			console.log(stdout);
			expect(stdout).toContain("Done!");
			expect(exitCode).toBe(0);
			expect(stderr).toBe("");

			expect(fs.readFileSync(TMP_PATH + "/e2e-demo.project", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/package.json", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/README.md", "utf8")).toMatchSnapshot();
		}, 10_000);
	});

	describe("Init 'custom-renderer' template", () => {
		const templateName = "custom-renderer";
		const templatePath = TEMPLATE_ROOT + "/" + templateName;

		beforeEach(() => rm.sync(TMP_PATH));

		it("should register as alias", async () => {
			const { stdout, stderr, exitCode } =
				await execa`node ${binPath} alias-template --force asd ${templatePath}`;

			console.log(stdout);
			expect(stdout).toContain("Template alias 'asd' with value");
			expect(exitCode).toBe(0);
			expect(stderr).toBe("");
		});

		it("should generate template with custom renderer", async () => {
			const { stdout, stderr, exitCode } = await execa("node", [
				binPath,
				"init",
				"asd",
				"e2e-demo",
				"./tmp",
				"--no-install",
				"--@fullName=Jane Doe",
				"--@projectDescription='Test project'",
				"--@lint=true"
			]);

			console.log(stdout);
			expect(stdout).toContain("Done!");
			expect(stdout).toContain("Rendering file with Mustache...");
			expect(stdout).toContain("id: 306521");
			expect(exitCode).toBe(0);
			expect(stderr).toBe("");

			expect(fs.readFileSync(TMP_PATH + "/index.js", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/package.json", "utf8")).toMatchSnapshot();
			expect(fs.readFileSync(TMP_PATH + "/README.md", "utf8")).toMatchSnapshot();
		}, 10_000);
	});
});
