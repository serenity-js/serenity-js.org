import React from 'react';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Link from '@docusaurus/Link';

import { PackageSkills } from '../../config/SkillsParser';
import SkillsNotAvailable from '../SkillsNotAvailable';

const AvailableSkills: React.FC = () => {

    const { siteConfig } = useDocusaurusContext();

    const packages = siteConfig.customFields.skills as Array<PackageSkills>;

    if (packages.length === 0) {
        return <SkillsNotAvailable />;
    }

    return (
        <table>
            <thead>
                <tr>
                    <th scope="col">Package</th>
                    <th scope="col">Skill</th>
                    <th scope="col">Description</th>
                </tr>
            </thead>
            <tbody>
                { packages.flatMap(({ name: packageName, skills }) =>
                    skills.map(skill => (
                        <tr key={ `${ packageName }/${ skill.name }` }>
                            <td><Link to={ `/api/${ packageName.split('/')[1] }` }><code>{ packageName }</code></Link></td>
                            <td><code>{ skill.name }</code></td>
                            <td>{ skill.description }</td>
                        </tr>
                    ))
                ) }
            </tbody>
        </table>
    );
};

export default AvailableSkills;
