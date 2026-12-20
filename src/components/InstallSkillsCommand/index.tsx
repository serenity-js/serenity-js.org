import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import CodeBlock from '@theme/CodeBlock';

import { PackageSkills } from '../../config/SkillsParser';
import SkillsNotAvailable from '../SkillsNotAvailable';

const InstallSkillsCommand: React.FC = () => {

    const { siteConfig } = useDocusaurusContext();

    const packages = siteConfig.customFields.skills as Array<PackageSkills>;

    if (packages.length === 0) {
        return <SkillsNotAvailable />;
    }

    const names = packages.map(({ name }) => name);

    const terminal = `pnpm approve ${ names.join(' ') }`;

    const permissions = [
        'permissions:',
        ...names.flatMap(name => [ `  '${ name }':`, '    skills: true' ]),
    ].join('\n');

    return (
        <>
            <CodeBlock language="shell" title="Terminal">{ terminal }</CodeBlock>
            <p>pnpm records your decision in <code>pnpm-workspace.yaml</code>:</p>
            <CodeBlock language="yaml" title="pnpm-workspace.yaml">{ permissions }</CodeBlock>
        </>
    );
};

export default InstallSkillsCommand;
