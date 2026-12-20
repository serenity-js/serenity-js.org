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

        const scriptsToReject = installScripts.filter(script => packageJson.scripts?.[script]);

        if (scriptsToReject.length > 0) {
            throw new Error(
                `Package ${ packageJson.name } ships agent skills and has an ${ scriptsToReject.join(', ') } script. ` +
                `"pnpm approve" approves a package's builds as well as its skills, so users would approve the script too.`
            );
        }

        const { name, description } = matter(fs.readFileSync(pathToSkillFile, 'utf8')).data;

        if (typeof name !== 'string' || typeof description !== 'string' || ! name.trim() || ! description.trim()) {
            throw new Error(`${ pathToSkillFile } needs a "name" and a "description" in its frontmatter`);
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
