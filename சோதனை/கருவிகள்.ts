import type { Oublier } from "@constl/interface";
import {
  créerConstellation,
  type Constellation,
  type ServicesAppli,
  type ServicesLibp2pNébuleuse,
} from "@constl/ipa";
import {
  créerHéliasTest,
  dossierTempoPropre,
  obtenirAdresseRelai,
  toutesConnectées,
} from "@constl/utils-tests";
import path from "path";

export const créerConstellationsTest = async <
  L extends ServicesLibp2pNébuleuse = ServicesLibp2pNébuleuse,
>({
  n,
  persistante = false,
  avecMandataire = true,
  mode,
}: {
  n: number;
  avecMandataire?: boolean;
  persistante?: boolean;
  mode?: "dév" | "prod";
}): Promise<{
  constls: Constellation<L>[];
  fermer: Oublier;
}> => {
  const { dossier, effacer } = await dossierTempoPropre();

  const constls: Constellation[] = [];

  const { hélias } = await créerHéliasTest({
    n,
    dossier: persistante ? dossier : undefined,
  });
  for (const i in [...Array(n).entries()]) {
    const constl = créerConstellation(
      {
        options: {
          mode,
        },
        services: {
          dossier: { dossier: path.join(dossier, i) },
          hélia: {
            hélia: hélias[i],
          },
        },
      },
      avecMandataire,
    );
    if (!avecMandataire) await constl.démarrer();
    constls.push(constl);
  }

  await connecterConstellations(constls);

  const fermer = async () => {
    await Promise.allSettled(constls.map((c) => c.fermer()));
    effacer();
  };

  return {
    constls,
    fermer,
  };
};

export const connecterConstellations = async <
  S extends ServicesAppli = ServicesAppli,
>(
  constellations: Constellation[],
) => {
  const libp2ps: Awaited<
    ReturnType<Constellation["services"]["libp2p"]["libp2p"]>
  >[] = [];
  for (const nébuleuse of constellations) {
    libp2ps.push(await nébuleuse.services.libp2p.libp2p());
  }
  await toutesConnectées(libp2ps, {
    adresseRelai: obtenirAdresseRelai(),
  });
};
