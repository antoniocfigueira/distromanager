import * as releasebot from '../services/aiService.js';
import { query } from '../services/db.js';

function validateRelease(data) {
  return data.title && data.artist && data.type && data.release_date;
}

async function getVisibleRelease(id, user) {
  const releases = await releasebot.listReleases({ user });
  return releases.find((release) => release.id === Number(id));
}

export async function chat(req, res) {
  if (!req.body.message?.trim()) {
    return res.status(400).json({ success: false, error: 'A mensagem Ã© obrigatÃ³ria.' });
  }

  await releasebot.streamChat(res, req.body.message.trim(), String(req.user.id), req.user);
}

export async function stream(req, res) {
  const message = req.query.message || 'Ajuda-me a organizar os prÃ³ximos lanÃ§amentos.';

  await releasebot.streamChat(res, message, String(req.user.id), req.user);
}

export async function getReleases(req, res, next) {
  try {
    const releases = await releasebot.listReleases({ ...req.query, user: req.user });
    res.json({ success: true, data: releases });
  } catch (error) {
    next(error);
  }
}

export async function getCampaigns(req, res, next) {
  try {
    const params = [];
    let where = '';

    if (req.user.role !== 'admin') {
      where = 'WHERE releases.user_id = ?';
      params.push(req.user.id);
    }

    const campaigns = await query(`
      SELECT campaigns.*, releases.title AS release_title, releases.type AS release_type, artists.name AS artist
      FROM campaigns
      JOIN releases ON releases.id = campaigns.release_id
      JOIN artists ON artists.id = releases.artist_id
      ${where}
      ORDER BY campaigns.created_at DESC
    `, params);

    res.json({ success: true, data: campaigns });
  } catch (error) {
    next(error);
  }
}

export async function deleteCampaign(req, res, next) {
  try {
    const params = [req.params.id];
    let where = 'WHERE campaigns.id = ?';

    if (req.user.role !== 'admin') {
      where += ' AND releases.user_id = ?';
      params.push(req.user.id);
    }

    const campaigns = await query(`
      SELECT campaigns.id
      FROM campaigns
      JOIN releases ON releases.id = campaigns.release_id
      ${where}
    `, params);

    if (!campaigns.length) {
      return res.status(404).json({ success: false, error: 'Campanha não encontrada.' });
    }

    await query('DELETE FROM campaigns WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: { id: Number(req.params.id) } });
  } catch (error) {
    next(error);
  }
}
export async function postRelease(req, res, next) {
  try {
    if (!validateRelease(req.body)) {
      return res.status(400).json({
        success: false,
        error: 'TÃ­tulo, artista, tipo e data sÃ£o obrigatÃ³rios.'
      });
    }

    const release = await releasebot.createRelease({ ...req.body, user_id: req.user.id });
    res.status(201).json({ success: true, data: release });
  } catch (error) {
    next(error);
  }
}

export async function putRelease(req, res, next) {
  try {
    const existingRelease = await getVisibleRelease(req.params.id, req.user);

    if (!existingRelease) {
      return res.status(404).json({ success: false, error: 'Release nÃ£o encontrado.' });
    }

    const fields = [];
    const params = [];

    for (const field of ['title', 'type', 'release_date', 'genre', 'distributor', 'priority', 'status', 'notes']) {
      if (req.body[field] !== undefined) {
        fields.push(`${field} = ?`);
        params.push(field === 'genre' && req.body[field] ? req.body[field].trim().toLowerCase() : req.body[field]);
      }
    }

    if (!fields.length && req.body.artist === undefined) {
      return res.status(400).json({ success: false, error: 'NÃ£o existem dados para atualizar.' });
    }

    if (fields.length) {
      params.push(req.params.id);
      await query(`UPDATE releases SET ${fields.join(', ')} WHERE id = ?`, params);
    }

    if (req.body.artist !== undefined) {
      await query('UPDATE artists SET name = ? WHERE id = ?', [req.body.artist, existingRelease.artist_id]);
    }

    const releases = await releasebot.listReleases({ user: req.user });
    const release = releases.find((item) => item.id === Number(req.params.id));
    res.json({ success: true, data: release || null });
  } catch (error) {
    next(error);
  }
}

export async function deleteRelease(req, res, next) {
  try {
    const existingRelease = await getVisibleRelease(req.params.id, req.user);

    if (!existingRelease) {
      return res.status(404).json({ success: false, error: 'Release nÃ£o encontrado.' });
    }

    await query('DELETE FROM releases WHERE id = ?', [req.params.id]);
    res.json({ success: true, data: { id: Number(req.params.id) } });
  } catch (error) {
    next(error);
  }
}

export async function deleteMyReleases(req, res, next) {
  try {
    await query('DELETE FROM releases WHERE user_id = ?', [req.user.id]);
    res.json({ success: true, message: 'Os teus releases foram apagados.' });
  } catch (error) {
    next(error);
  }
}


