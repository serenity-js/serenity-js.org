import glob from 'fast-glob';
import fs from 'fs';
import path from 'path';
import { parse } from 'yaml';

export interface SkillDetails {
    name: string;
    description: string;
}

export interface PackageSkills {
    name: string;
    version: string;
    skills: SkillDetails[];
}

/**
 * Parses the YAML front matter between the opening `---` line of a SKILL.md file and the next `---` line.
 */
function parseFrontMatter(pathToSkillFile: string): { name: string, description: string } {
    const lines = fs.readFileSync(pathToSkillFile, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/);

    if (lines[0].trimEnd() !== '---') {
        throw new Error(`${ pathToSkillFile } must start with a "---" line`);
    }

    const end = lines.findIndex((line, index) => index > 0 && line.trimEnd() === '---');

    if (end < 0) {
        throw new Error(`${ pathToSkillFile } has no closing "---" line after its frontmatter`);
    }

    let frontMatter: unknown;

    try {
        frontMatter = parse(lines.slice(1, end).join('\n'));
    }
    catch (error) {
        throw new Error(`${ pathToSkillFile } has frontmatter that isn't valid YAML`, { cause: error });
    }

    const { name, description } = (frontMatter ?? {}) as Record<string, unknown>;

    if (! frontMatter || typeof frontMatter !== 'object' || Array.isArray(frontMatter)
        || typeof name !== 'string' || typeof description !== 'string' || ! name.trim() || ! description.trim()) {
        throw new Error(`${ pathToSkillFile } needs a YAML mapping with a "name" and a "description" in its frontmatter`);
    }

    return { name, description };
}

const installScripts = [ 'install', 'preinstall', 'postinstall' ];

/**
 * Finds the agent skills shipped by the installed packages, based on the `skills/<name>/SKILL.md` files
 * and the `package.json` file next to the `skills/` directory.
 *
 * Fails when a package that ships skills has an install script, because `pnpm approve`
 * approves a package's builds as well as its skills.
 */
export function parseSkills(globPathsToSkillFiles: string[]): PackageSkills[] {
    const pathsToSkillFiles = glob.sync(globPathsToSkillFiles, { onlyFiles: true, absolute: true }).sort();

    const skillsByPackage = new Map<string, PackageSkills>();

    for (const pathToSkillFile of pathsToSkillFiles) {
        const pathToPackageJson = path.resolve(path.dirname(pathToSkillFile), '..', '..', 'package.json');

        const packageJson = JSON.parse(fs.readFileSync(pathToPackageJson, 'utf8'));

        if (typeof packageJson.name !== 'string' || ! /^@serenity-js\/[a-z0-9-]+$/.test(packageJson.name)) {
            throw new Error(`${ pathToPackageJson } needs a "name" such as "@serenity-js/core"`);
        }

        const scriptsToReject = installScripts.filter(script => packageJson.scripts?.[script]);

        if (scriptsToReject.length > 0 || fs.existsSync(path.resolve(path.dirname(pathToPackageJson), 'binding.gyp'))) {
            throw new Error(
                `Package ${ packageJson.name } ships agent skills and has an install script (${ scriptsToReject.join(', ') || 'binding.gyp' }). ` +
                `"pnpm approve" approves a package's builds as well as its skills, so users would approve the script too.`
            );
        }

        const { name, description } = parseFrontMatter(pathToSkillFile);

        if (name.trim() !== path.basename(path.dirname(pathToSkillFile))) {
            throw new Error(`${ pathToSkillFile } has the name "${ name }", which must match its directory name`);
        }

        const entry = skillsByPackage.get(packageJson.name) ?? {
            name: packageJson.name,
            version: packageJson.version,
            skills: [],
        };

        entry.skills.push({ name: name.trim(), description: description.trim().replace(/\s+/g, ' ') });
        skillsByPackage.set(packageJson.name, entry);
    }

    return [ ...skillsByPackage.values() ];
}

export default parseSkills;
