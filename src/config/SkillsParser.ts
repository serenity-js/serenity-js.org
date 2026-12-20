import glob from 'fast-glob';
import matter from 'gray-matter';
import fs from 'fs';
import path from 'path';

export interface SkillDetails {
    name: string;
    description: string;
}

export interface PackageSkills {
    name: string;
    version: string;
    skills: SkillDetails[];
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

        // JavaScript frontmatter would be evaluated by gray-matter, so only YAML is allowed
        const { name, description } = matter(fs.readFileSync(pathToSkillFile, 'utf8'), {
            language: 'yaml',
            engines: {
                javascript: () => { throw new Error(`${ pathToSkillFile } uses JavaScript frontmatter; use YAML`); },
                js: () => { throw new Error(`${ pathToSkillFile } uses JavaScript frontmatter; use YAML`); },
            },
        }).data;

        if (typeof name !== 'string' || typeof description !== 'string' || ! name.trim() || ! description.trim()) {
            throw new Error(`${ pathToSkillFile } needs a "name" and a "description" in its frontmatter`);
        }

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
